require("dotenv").config();

const express = require("express");
const { 
  Connection, 
  PublicKey, 
  Keypair, 
  SystemProgram, 
  Transaction 
} = require("@solana/web3.js");

const fs = require("fs");
const pool = require("./db");
const cron = require("node-cron");

// 🔐 LOAD REWARD WALLET (firma automatica backend)
const rewardWallet = Keypair.fromSecretKey(
  new Uint8Array(
    JSON.parse(
      fs.readFileSync(process.env.REWARD_WALLET_KEYPAIR)
    )
  )
);

console.log("✅ Reward wallet loaded:", rewardWallet.publicKey.toBase58());

/* =========================================================
   EXPRESS SERVER
========================================================= */

const app = express();
app.use(express.json());

app.listen(3001, () => {
  console.log("🚀 Backend API running on port 3001");
});

/* =========================================================
   SOLANA CONFIG
========================================================= */

// 🔹 Connessione RPC
const connection = new Connection(process.env.RPC_URL);

// 🔹 Token Mint (solo quando sarà live)
let TOKEN_MINT = null;

try {
  if (process.env.TOKEN_MINT) {
    TOKEN_MINT = new PublicKey(process.env.TOKEN_MINT);
    console.log("✅ TOKEN_MINT caricato correttamente");
  } else {
    console.log("⚠️ TOKEN_MINT non impostato (snapshot disattivato)");
  }
} catch (err) {
  console.log("❌ TOKEN_MINT non valido");
}

// 🔹 Program ID SPL Token
const TOKEN_PROGRAM_ID = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
);

const MIN_HOLD = 1;

/* =========================================================
   ROUTE API — GET USER REWARDS
========================================================= */

app.get("/user/:wallet", async (req, res) => {
  const { wallet } = req.params;

  try {
    const result = await pool.query(
      "SELECT rewards_accumulated FROM user_rewards WHERE wallet_address = $1",
      [wallet]
    );

    if (result.rows.length === 0) {
      return res.json({ rewards_accumulated: 0 });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Errore API /user:", err);
    res.status(500).json({ error: "Errore server" });
  }
});

/* =========================================================
   ROUTE API — CLAIM REWARD
========================================================= */

const { Keypair, Transaction, SystemProgram } = require("@solana/web3.js");

// Minimo claim in SOL (o equivalente in token)
const MIN_CLAIM = 0.5;

app.post("/claim/:wallet", async (req, res) => {
  const { wallet } = req.params;

  if (!TOKEN_MINT) {
    return res.status(400).json({ error: "Token non configurato" });
  }

  try {
    // 1️⃣ Leggi i rewards disponibili dal database
    const result = await pool.query(
      "SELECT rewards_accumulated, rewards_claimed FROM user_rewards WHERE wallet_address = $1",
      [wallet]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Nessun reward disponibile" });
    }

    const { rewards_accumulated, rewards_claimed } = result.rows[0];
    const rewardAvailable = rewards_accumulated - rewards_claimed;

    if (rewardAvailable < MIN_CLAIM) {
      return res.status(400).json({ error: `Claim minimo: ${MIN_CLAIM} token` });
    }

    // 2️⃣ Firma e invia token dal Reward Wallet
    const rewardWalletSecret = process.env.REWARD_WALLET_SECRET; // Base58 o array di numeri
    if (!rewardWalletSecret) {
      return res.status(500).json({ error: "Reward wallet non configurato" });
    }

    const rewardWallet = Keypair.fromSecretKey(
      Uint8Array.from(JSON.parse(rewardWalletSecret))
    );

    const recipient = new PublicKey(wallet);

    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: rewardWallet.publicKey,
        toPubkey: recipient,
        lamports: Math.floor(rewardAvailable * 1e9), // 1 token = 1 SOL in lamports, adattare se token SPL
      })
    );

    const signature = await connection.sendTransaction(transaction, [rewardWallet]);
    await connection.confirmTransaction(signature, "confirmed");

    // 3️⃣ Aggiorna database
    await pool.query(
      `UPDATE user_rewards
       SET rewards_claimed = rewards_claimed + $1
       WHERE wallet_address = $2`,
      [rewardAvailable, wallet]
    );

    res.json({ success: true, claimed: rewardAvailable, signature });
  } catch (err) {
    console.error("Errore /claim:", err);
    res.status(500).json({ error: "Errore server" });
  }
});

/* =========================================================
   SNAPSHOT HOLDERS
========================================================= */

async function takeSnapshot() {
  if (!TOKEN_MINT) {
    console.log("⛔ Snapshot saltato: TOKEN_MINT non configurato");
    return;
  }

  console.log("⏱ Inizio snapshot holders...");

  try {
    const accounts = await connection.getParsedProgramAccounts(
      TOKEN_PROGRAM_ID,
      {
        filters: [
          { dataSize: 165 },
          { memcmp: { offset: 0, bytes: TOKEN_MINT.toBase58() } },
        ],
        encoding: "jsonParsed",
        commitment: "confirmed",
      }
    );

    const filteredAccounts = accounts.filter(
      acc =>
        acc.account.data.parsed.info.tokenAmount.uiAmount >= MIN_HOLD
    );

    for (const account of filteredAccounts) {
      const info = account.account.data.parsed.info;
      const wallet = info.owner;
      const amount = info.tokenAmount.uiAmount;

      await pool.query(
        `INSERT INTO holders_snapshot 
         (wallet_address, token_amount, snapshot_time)
         VALUES ($1, $2, NOW())`,
        [wallet, amount]
      );
    }

    console.log(
      `✅ Snapshot completato. Totale holder salvati: ${filteredAccounts.length}`
    );
  } catch (err) {
    console.error("Errore snapshot:", err);
  }
}

/* =========================================================
   PROCESS DAILY REWARDS
========================================================= */

async function processDailyRewards(totalFeesReceived) {
  try {
    console.log("💰 Inizio calcolo reward giornaliero...");

    const rewardsToDistribute = totalFeesReceived * 0.7;

    const snapshotResult = await pool.query(`
      SELECT wallet_address, token_amount
      FROM holders_snapshot
      WHERE snapshot_time = (
        SELECT MAX(snapshot_time) FROM holders_snapshot
      )
    `);

    const holders = snapshotResult.rows;

    if (holders.length === 0) {
      console.log("❌ Nessuno snapshot trovato.");
      return;
    }

    const totalEligibleTokens = holders.reduce(
      (sum, h) => sum + parseFloat(h.token_amount),
      0
    );

    await pool.query(
      `INSERT INTO reward_pool 
       (date, total_rewards_added, total_eligible_tokens)
       VALUES (NOW(), $1, $2)`,
      [rewardsToDistribute, totalEligibleTokens]
    );

    for (const holder of holders) {
      const wallet = holder.wallet_address;
      const amount = parseFloat(holder.token_amount);

      if (totalEligibleTokens === 0) continue;

      const percentage = amount / totalEligibleTokens;
      const rewardShare = rewardsToDistribute * percentage;

      await pool.query(
        `
        INSERT INTO user_rewards (wallet_address, rewards_accumulated, rewards_claimed)
        VALUES ($1, $2, 0)
        ON CONFLICT (wallet_address)
        DO UPDATE SET
          rewards_accumulated = user_rewards.rewards_accumulated + $2
        `,
        [wallet, rewardShare]
      );
    }

    console.log("✅ Distribuzione reward completata.");

  } catch (err) {
    console.error("Errore reward giornaliero:", err);
  }
}

/* =========================================================
   CRON JOBS
========================================================= */

// Snapshot immediato (solo se TOKEN_MINT esiste)
takeSnapshot();

// Snapshot ogni 6 ore
cron.schedule("0 */6 * * *", () => {
  console.log("⏱ Cron snapshot (ogni 6 ore)");
  takeSnapshot();
});

// Reward giornaliero
cron.schedule("0 0 * * *", () => {
  console.log("💰 Cron reward giornaliero attivato");
  processDailyRewards(1000); // simulazione fee
});
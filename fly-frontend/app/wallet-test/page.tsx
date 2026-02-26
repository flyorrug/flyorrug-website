"use client";

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export default function WalletTest() {
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    if (!publicKey) return;

    connection.getBalance(publicKey).then((lamports) => {
      setBalance(lamports / LAMPORTS_PER_SOL);
    });
  }, [publicKey, connection]);

  return (
    <div style={{ padding: "40px" }}>
      <h1>Fly App - Wallet Test</h1>

      <WalletMultiButton />

      {connected && (
        <>
          <p style={{ marginTop: "20px" }}>
            Wallet: {publicKey?.toBase58()}
          </p>

          <p>
            Saldo SOL: {balance !== null ? balance : "Loading..."}
          </p>
        </>
      )}
    </div>
  );
}
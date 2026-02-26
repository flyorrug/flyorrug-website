// app/page.tsx
"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useEffect, useState } from "react";

// ---- Import Swiper ----
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

export default function Home() {
  const { publicKey } = useWallet();
  const [rewards, setRewards] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

const TOKEN_MINT = "6ur1saqoyYYcsFwV2XNr6czhAsgLnXZU2uuobJN6pump";

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!publicKey) return;

    fetch(`http://localhost:3001/user/${publicKey.toBase58()}`)
      .then(res => res.json())
      .then(data => setRewards(data.rewards_accumulated))
      .catch(err => console.error("Errore fetching rewards:", err));
  }, [publicKey]);

  const handleClaim = async () => {
    if (!publicKey || rewards === null) return;

    setLoading(true);

    try {
      const res = await fetch(
        `http://localhost:3001/claim/${publicKey.toBase58()}`,
        { method: "POST" }
      );

      const data = await res.json();

      if (res.ok) {
        alert(`✅ Claim completed: ${data.claimedAmount} tokens sent!`);
        setRewards(data.rewardsRemaining);
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Error during claim.");
    }

    setLoading(false);
  };

  if (!mounted) return null;

  return (

    <main className="min-h-screen flex flex-col items-center bg-background px-6 py-20">


      {/* HERO */}
      <section className="w-full max-w-5xl text-center mb-24">
  
  {/* CA Badge cliccabile */}
<a
  href="https://axiom.trade" // qui metti l'URL desiderato (Pumpfun o Axion)
  target="_blank" // apre in una nuova scheda
  rel="noopener noreferrer" // buona pratica sicurezza
  className="inline-flex items-center bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold px-4 py-2 rounded-full shadow-lg mb-20 mx-auto hover:scale-105 transition-transform duration-300"
>
  <span className="mr-2">💎</span>
  CA: {TOKEN_MINT}
</a>
        <h1 className="text-hero font-extrabold uppercase text-foreground mb-12">
          Earn While You Hold
        </h1>

        <p className="text-grayLight text-subtitle mb-12 max-w-2xl mx-auto">
          Connect your wallet to track rewards, claim distributions, and participate in the FlyOrRug ecosystem.
        </p>

        <div className="flex justify-center">
          <WalletMultiButton className="!px-16 !py-8 !text-3xl !bg-gradient-to-r !from-blue-600 !to-purple-600 shadow-[0_0_60px_rgba(139,92,246,0.6)] hover:!scale-110 transition-all duration-300" />
        </div>

        {publicKey && (
          <div className="mt-10 p-8 rounded-3xl bg-card/80 border border-border shadow-card hover:shadow-cardHover transition-all duration-500">
            <p className="text-sm text-grayLight mb-2">
              Connected Wallet
            </p>

            <p className="text-accent break-all mb-6 font-mono">
              {publicKey.toBase58()}
            </p>

            <p className="text-lg md:text-xl mb-6">
              Rewards Available:{" "}
              <span className="text-primary font-bold">
                {rewards ?? "Loading..."}
              </span>
            </p>

            <button
              onClick={handleClaim}
              disabled={loading || !rewards || rewards < 0.5}
              className="px-20 py-16 rounded-xl bg-gradient-to-r from-primary to-secondary hover:scale-110 transition-all duration-300 disabled:opacity-40 shadow-btn font-semibold text-lg"
            >
              {loading ? "Processing..." : "Claim Rewards"}
            </button>
          </div>
        )}
      </section>

      <div className="w-full flex justify-center my-24">
  <div className="w-3/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
</div>

      {/* REWARD SYSTEM */}
      <section className="w-full max-w-5xl text-center mb-24">
        <h2 className="text-section font-bold uppercase mb-12 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
          Reward System
        </h2>

        <div className="flex flex-col md:flex-row md:items-center bg-card/80 p-10 rounded-3xl border border-border shadow-card hover:shadow-cardHover transition-all duration-500 gap-8">

  {/* Testo */}
  <ul className="space-y-5 text-lg text-grayLight text-left md:w-1/2">
    <li className="font-semibold">Daily snapshot system</li>
    <li className="font-semibold">Automatic reward allocation</li>
    <li className="font-semibold">Minimum claim threshold: 0.5 SOL</li>
    <li className="font-semibold">Transparent on-chain distribution</li>
  </ul>

  {/* Immagine completamente a destra */}
  <div className="md:w-1/2 flex justify-end">
    <img
      src="/reward-image.png"
      alt="Reward"
      className="w-80 h-auto object-contain rounded-xl shadow-lg"
    />
  </div>

</div>
      </section>

      <div className="w-full flex justify-center my-24">
  <div className="w-3/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
</div>

      {/* MISSION */}
      <section className="w-full max-w-4xl text-center mb-24">
        <h2 className="text-section font-bold uppercase mb-12 bg-gradient-to-r from-secondary via-primary to-secondary bg-clip-text text-transparent">
          Our Mission
        </h2>

        <p className="text-grayLight leading-relaxed text-subtitle">
          FLYORRUG was born from a collective experience — not one person’s story,
          but thousands who have witnessed the same cycle: hype, promises,
          takeoff… then collapse.
          <br /><br />
          Here, the rules are transparent. This plane flies only when the community keeps it flying.
          <br /><br />
          70% of generated fees are redistributed to long-term supporters who help maintain stability.
          <br /><br />
          <span className="text-accent font-bold">
            If this plane flies, it will fly because people chose to keep it in the air. ✈️
          </span>
        </p>
      </section>

<Swiper
  spaceBetween={30}
  centeredSlides={true}
  autoplay={{
    delay: 5000, // <-- ora 5 secondi
    disableOnInteraction: false,
  }}
  navigation={true}
  loop={true}
  modules={[Navigation, Autoplay]}
  className="w-full h-[500px] rounded-3xl mb-24"
>
  <SwiperSlide className="!flex !items-center !justify-center">
    <img
      src="/image1.png"
      alt="Slide 1"
      className="block mx-auto max-h-[420px] w-auto object-contain"
    />
  </SwiperSlide>

  <SwiperSlide className="!flex !items-center !justify-center">
    <img
      src="/image2.png"
      alt="Slide 2"
      className="block mx-auto max-h-[420px] w-auto object-contain"
    />
  </SwiperSlide>

  <SwiperSlide className="!flex !items-center !justify-center">
    <img
      src="/image3.png"
      alt="Slide 3"
      className="block mx-auto max-h-[420px] w-auto object-contain"
    />
  </SwiperSlide>
</Swiper>

      <div className="w-full flex justify-center my-24">
  <div className="w-3/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
</div>

      {/* ROADMAP */}
      <section className="w-full max-w-6xl text-center mb-24">
        <h2 className="text-section font-bold uppercase mb-16 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
          Growth Milestones
        </h2>

        <div className="grid md:grid-cols-2 gap-10">
          {[
            "$100K Market Cap — Community Airdrop",
            "$500K Market Cap — Staking Launch",
            "$1M Market Cap — Reward Multiplier Activation",
            "$5M Market Cap — Ecosystem Expansion",
          ].map((item, index) => (
            <div
              key={index}
              className="p-8 rounded-3xl bg-card/80 border border-border hover:scale-105 transition-all duration-500 shadow-card text-grayLight font-semibold"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      <div className="w-full flex justify-center my-24">
  <div className="w-3/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
</div>

      {/* HOLDER BENEFITS */}
      <section className="w-full max-w-6xl text-center">
        <h2 className="text-section font-bold uppercase mb-16 bg-gradient-to-r from-secondary via-primary to-secondary bg-clip-text text-transparent">
          Long-Term Holder Benefits
        </h2>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="p-10 rounded-3xl bg-card/80 border border-border shadow-card hover:scale-105 transition-all duration-500 text-grayLight font-semibold">
            30 Days Holding — Loyalty Bonus Tier
          </div>

          <div className="p-10 rounded-3xl bg-card/80 border border-border shadow-card hover:scale-105 transition-all duration-500 text-grayLight font-semibold">
            90 Days Holding — Enhanced Reward Tier
          </div>
        </div>
      </section>

    </main>
  );
}
// app/layout.tsx
"use client";

import "./globals.css";

import { ReactNode } from "react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import {
  ConnectionProvider,
  WalletProvider
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter
} from "@solana/wallet-adapter-wallets";

import "@solana/wallet-adapter-react-ui/styles.css";

interface Props {
  children: ReactNode;
}

export default function RootLayout({ children }: Props) {
  const network = WalletAdapterNetwork.Mainnet;
  const endpoint = "https://api.mainnet-beta.solana.com";

  const wallets = [
    new PhantomWalletAdapter(),
    new SolflareWalletAdapter({ network })
  ];

  return (
    <html lang="en" className="bg-black">
      <body className="bg-black text-white min-h-screen antialiased">
        <ConnectionProvider endpoint={endpoint}>
          <WalletProvider wallets={wallets} autoConnect>
            <WalletModalProvider>

              {/* Global DeFi Background */}
              <div className="relative min-h-screen bg-gradient-to-br from-black via-gray-950 to-black overflow-hidden">

                {/* Purple Glow */}
                <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-purple-600 opacity-20 blur-[200px] rounded-full pointer-events-none"></div>

                {/* Blue Glow */}
                <div className="absolute bottom-[-300px] right-[-200px] w-[700px] h-[700px] bg-blue-600 opacity-20 blur-[200px] rounded-full pointer-events-none"></div>

                {/* Content */}
                <div className="relative z-10">
                  {children}
                </div>

              </div>

            </WalletModalProvider>
          </WalletProvider>
        </ConnectionProvider>
      </body>
    </html>
  );
}
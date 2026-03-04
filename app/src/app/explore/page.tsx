"use client";

import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";

const TRENDING = [
  { sendtag: "vitalik", price: "32 USDC", change: "+12%" },
  { sendtag: "gm", price: "32 SEND", change: "+8%" },
  { sendtag: "eth", price: "32 USDC", change: "+5%" },
  { sendtag: "defi", price: "8 USDC", change: "+3%" },
];

export default function ExplorePage() {
  return (
    <AppLayout>
      <div className="p-6 lg:p-8">
        <h1 className="mb-6 text-2xl font-bold text-white">Explore</h1>
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-[#a0a0a0]">Trending</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRENDING.map((item) => (
              <Link
                key={item.sendtag}
                href="/"
                className="block rounded-xl border border-[#2e373a] bg-[#1a2226] p-4 transition-all hover:border-[#25e06d]"
              >
                <div className="text-lg font-semibold text-white">/{item.sendtag}</div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[#a0a0a0]">{item.price}</span>
                  <span className="text-sm text-[#25e06d]">{item.change}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-lg font-semibold text-[#a0a0a0]">About</h2>
          <p className="max-w-2xl text-[#a0a0a0]">
            The Sendtag Marketplace lets you buy and sell sendtags — human-readable usernames on Send.app. 
            List your sendtags for USDC or SEND, set your price, and connect with buyers.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}

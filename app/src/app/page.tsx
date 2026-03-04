"use client";

import { useQuery } from "@tanstack/react-query";
import { ConnectWallet } from "@/components/ConnectWallet";
import { ListingCard } from "@/components/ListingCard";

type Listing = {
  id?: string;
  sendtag: string;
  price_wei: string;
  payment_token: string;
};

async function fetchListings(): Promise<Listing[]> {
  const res = await fetch("/api/listings");
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Failed to fetch: ${res.status}`);
  }
  return res.json();
}

export default function Home() {
  const { data: listings, isLoading, error } = useQuery({
    queryKey: ["listings"],
    queryFn: fetchListings,
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Sendtag Marketplace
          </h1>
          <ConnectWallet />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <h2 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Listings
        </h2>

        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-600 dark:border-t-zinc-400" />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400">
            {error instanceof Error ? error.message : "Failed to load listings"}
          </div>
        )}

        {!isLoading && !error && (!listings || listings.length === 0) && (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 py-16 text-center text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400">
            No listings yet. Be the first to list a sendtag!
          </div>
        )}

        {!isLoading && !error && listings && listings.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id ?? listing.sendtag}
                sendtag={listing.sendtag}
                price_wei={listing.price_wei}
                payment_token={listing.payment_token}
                id={listing.id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

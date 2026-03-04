"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { useBuyListing } from "@/hooks/useBuyListing";

function formatPrice(wei: string, decimals = 6): string {
  const value = Number(wei) / 10 ** decimals;
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  if (value >= 0.01) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return value.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

export default function ListingPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: listing, isLoading, error } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const res = await fetch(`/api/listings/${id}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to fetch listing");
      }
      return res.json();
    },
    enabled: !!id,
  });

  const { buy, isPending, error: buyError } = useBuyListing(listing);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
        <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Sendtag Marketplace
            </Link>
            <ConnectWallet />
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-12">
          <div className="animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700 h-48" />
        </main>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
        <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Sendtag Marketplace
            </Link>
            <ConnectWallet />
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-12">
          <p className="text-red-600 dark:text-red-400">
            {error instanceof Error ? error.message : "Listing not found"}
          </p>
          <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">
            ← Back to marketplace
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Sendtag Marketplace
          </Link>
          <ConnectWallet />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12">
        <Link href="/" className="mb-6 inline-block text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
          ← Back to marketplace
        </Link>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            /{listing.sendtag}
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-semibold text-zinc-800 dark:text-zinc-200">
              {formatPrice(listing.price_wei)} {listing.payment_token}
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Seller: {listing.seller_address}
          </p>

          {buyError && (
            <p className="mt-4 text-sm text-red-600 dark:text-red-400">{buyError}</p>
          )}
          <div className="mt-6">
            <button
              onClick={() => buy()}
              disabled={isPending}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Processing..." : "Buy now"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

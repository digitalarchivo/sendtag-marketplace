"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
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
      <AppLayout>
        <div className="p-6 lg:p-8">
          <div className="animate-pulse rounded-xl bg-[#1a2226] h-64" />
        </div>
      </AppLayout>
    );
  }

  if (error || !listing) {
    return (
      <AppLayout>
        <div className="p-6 lg:p-8">
          <p className="text-red-400">
            {error instanceof Error ? error.message : "Listing not found"}
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-[#25e06d] hover:underline"
          >
            ← Back to marketplace
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 lg:p-8">
        <Link
          href="/"
          className="mb-6 inline-block text-[#a0a0a0] hover:text-white"
        >
          ← Back to marketplace
        </Link>

        <div className="rounded-xl border border-[#2e373a] bg-[#1a2226] p-6">
          <h1 className="text-2xl font-bold text-white">
            /{listing.sendtag}
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-semibold text-white">
              {formatPrice(listing.price_wei)} {listing.payment_token}
            </span>
            <span
              className={`rounded px-2 py-0.5 text-sm font-medium ${
                listing.payment_token === "USDC"
                  ? "bg-[#303e44] text-white"
                  : "bg-[#25e06d]/20 text-[#25e06d]"
              }`}
            >
              {listing.payment_token}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#a0a0a0]">
            Seller: {listing.seller_address}
          </p>

          {buyError && (
            <p className="mt-4 text-sm text-red-400">{buyError}</p>
          )}
          <div className="mt-6">
            <button
              onClick={() => buy()}
              disabled={isPending}
              className="w-full rounded-lg bg-[#25e06d] px-4 py-3 font-medium text-[#111618] transition-colors hover:bg-[#1fc55d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Processing..." : "Buy now"}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

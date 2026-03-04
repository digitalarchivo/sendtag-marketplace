"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/AppLayout";
import { ListingCard } from "@/components/ListingCard";
import { MarketplaceFilters } from "@/components/MarketplaceFilters";

type Listing = {
  id?: string;
  sendtag: string;
  price_wei: string;
  payment_token: string;
};

type FilterState = {
  search: string;
  minLength: string;
  maxLength: string;
  sortBy: "price_asc" | "price_desc" | "newest";
  paymentToken: "all" | "USDC" | "SEND";
};

const defaultFilters: FilterState = {
  search: "",
  minLength: "",
  maxLength: "",
  sortBy: "price_asc",
  paymentToken: "all",
};

const MOCK_LISTINGS: Listing[] = [
  { id: "1", sendtag: "alice", price_wei: "4000000", payment_token: "USDC" },
  { id: "2", sendtag: "vitalik", price_wei: "32000000", payment_token: "USDC" },
  { id: "3", sendtag: "send", price_wei: "16000000", payment_token: "SEND" },
  { id: "4", sendtag: "crypto", price_wei: "8000000", payment_token: "USDC" },
  { id: "5", sendtag: "dev", price_wei: "32000000", payment_token: "SEND" },
  { id: "6", sendtag: "base", price_wei: "4000000", payment_token: "USDC" },
  { id: "7", sendtag: "eth", price_wei: "32000000", payment_token: "USDC" },
  { id: "8", sendtag: "btc", price_wei: "32000000", payment_token: "SEND" },
  { id: "9", sendtag: "defi", price_wei: "8000000", payment_token: "USDC" },
  { id: "10", sendtag: "nft", price_wei: "16000000", payment_token: "SEND" },
  { id: "11", sendtag: "dao", price_wei: "4000000", payment_token: "USDC" },
  { id: "12", sendtag: "web3", price_wei: "8000000", payment_token: "USDC" },
  { id: "13", sendtag: "gm", price_wei: "32000000", payment_token: "SEND" },
  { id: "14", sendtag: "wagmi", price_wei: "4000000", payment_token: "USDC" },
  { id: "15", sendtag: "ape", price_wei: "16000000", payment_token: "SEND" },
  { id: "16", sendtag: "degen", price_wei: "8000000", payment_token: "USDC" },
  { id: "17", sendtag: "builder", price_wei: "4000000", payment_token: "USDC" },
  { id: "18", sendtag: "anon", price_wei: "16000000", payment_token: "SEND" },
  { id: "19", sendtag: "alpha", price_wei: "8000000", payment_token: "USDC" },
  { id: "20", sendtag: "ser", price_wei: "32000000", payment_token: "USDC" },
];

async function fetchListings(): Promise<Listing[]> {
  try {
    const res = await fetch("/api/listings");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {
    // Fall through to mock data
  }
  return MOCK_LISTINGS;
}

function filterAndSort(
  listings: Listing[],
  filters: FilterState
): Listing[] {
  let result = [...listings];

  if (filters.search) {
    const q = filters.search.toLowerCase().trim();
    result = result.filter((l) =>
      l.sendtag.toLowerCase().includes(q)
    );
  }

  if (filters.minLength) {
    const min = parseInt(filters.minLength, 10);
    result = result.filter((l) => l.sendtag.length >= min);
  }

  if (filters.maxLength) {
    const max = parseInt(filters.maxLength, 10);
    result = result.filter((l) => l.sendtag.length <= max);
  }

  if (filters.paymentToken !== "all") {
    result = result.filter(
      (l) => l.payment_token === filters.paymentToken
    );
  }

  if (filters.sortBy === "price_asc") {
    result.sort((a, b) => Number(a.price_wei) - Number(b.price_wei));
  } else if (filters.sortBy === "price_desc") {
    result.sort((a, b) => Number(b.price_wei) - Number(a.price_wei));
  } else if (filters.sortBy === "newest") {
    result.reverse();
  }

  return result;
}

export default function Home() {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ["listings"],
    queryFn: fetchListings,
  });

  const filteredListings = useMemo(
    () => (listings ? filterAndSort(listings, filters) : []),
    [listings, filters]
  );

  return (
    <AppLayout>
      <div className="p-6 lg:p-8">
        <h1 className="mb-6 text-2xl font-bold text-white">
          Marketplace
        </h1>

        <div className="mb-6">
          <MarketplaceFilters filters={filters} onFiltersChange={setFilters} />
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2e373a] border-t-[#25e06d]" />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {error instanceof Error ? error.message : "Failed to load listings"}
          </div>
        )}

        {!isLoading && !error && (!listings || listings.length === 0) && (
          <div className="rounded-xl border border-dashed border-[#2e373a] bg-[#1a2226]/50 py-16 text-center text-[#a0a0a0]">
            No listings yet. Be the first to list a sendtag!
          </div>
        )}

        {!isLoading && !error && filteredListings.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredListings.map((listing) => (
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

        {!isLoading && !error && listings && listings.length > 0 && filteredListings.length === 0 && (
          <div className="rounded-xl border border-[#2e373a] bg-[#1a2226]/50 py-12 text-center text-[#a0a0a0]">
            No listings match your filters.
          </div>
        )}
      </div>
    </AppLayout>
  );
}

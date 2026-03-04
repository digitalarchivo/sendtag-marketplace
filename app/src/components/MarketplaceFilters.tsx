"use client";

import { useState } from "react";

type FilterState = {
  search: string;
  minLength: string;
  maxLength: string;
  sortBy: "price_asc" | "price_desc" | "newest";
  paymentToken: "all" | "USDC" | "SEND";
};

type Props = {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
};

export function MarketplaceFilters({ filters, onFiltersChange }: Props) {
  const [showFilters, setShowFilters] = useState(false);

  const update = (key: keyof FilterState, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4">
      {/* Search + Filter toggle - ens.vision style */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search sendtags..."
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
            className="w-full rounded-lg border border-[#2e373a] bg-[#1a2226] px-4 py-2.5 pl-10 text-sm text-white placeholder-[#6b7280] focus:border-[#25e06d] focus:outline-none focus:ring-1 focus:ring-[#25e06d]"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]">⌕</span>
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            showFilters
              ? "bg-[#25e06d] text-[#111618]"
              : "border border-[#2e373a] bg-[#1a2226] text-[#a0a0a0] hover:border-[#3d4a4f] hover:text-white"
          }`}
        >
          Filters
          <span className="text-xs">▾</span>
        </button>
      </div>

      {/* Expandable filter panel - ens.vision style */}
      {showFilters && (
        <div className="rounded-xl border border-[#2e373a] bg-[#1a2226] p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#a0a0a0]">
                Min length
              </label>
              <select
                value={filters.minLength}
                onChange={(e) => update("minLength", e.target.value)}
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-3 py-2 text-sm text-white focus:border-[#25e06d] focus:outline-none"
              >
                <option value="">Any</option>
                <option value="1">1 char</option>
                <option value="2">2 chars</option>
                <option value="3">3 chars</option>
                <option value="4">4 chars</option>
                <option value="5">5 chars</option>
                <option value="6">6+ chars</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#a0a0a0]">
                Max length
              </label>
              <select
                value={filters.maxLength}
                onChange={(e) => update("maxLength", e.target.value)}
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-3 py-2 text-sm text-white focus:border-[#25e06d] focus:outline-none"
              >
                <option value="">Any</option>
                <option value="1">1 char</option>
                <option value="2">2 chars</option>
                <option value="3">3 chars</option>
                <option value="4">4 chars</option>
                <option value="5">5 chars</option>
                <option value="6">6+ chars</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#a0a0a0]">
                Sort by
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => update("sortBy", e.target.value)}
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-3 py-2 text-sm text-white focus:border-[#25e06d] focus:outline-none"
              >
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#a0a0a0]">
                Payment
              </label>
              <select
                value={filters.paymentToken}
                onChange={(e) => update("paymentToken", e.target.value)}
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-3 py-2 text-sm text-white focus:border-[#25e06d] focus:outline-none"
              >
                <option value="all">All</option>
                <option value="USDC">USDC</option>
                <option value="SEND">SEND</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

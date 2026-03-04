"use client";

import { AppLayout } from "@/components/AppLayout";

export default function ListPage() {
  return (
    <AppLayout>
      <div className="p-6 lg:p-8">
        <h1 className="mb-6 text-2xl font-bold text-white">List your sendtag</h1>
        <div className="max-w-xl rounded-xl border border-[#2e373a] bg-[#1a2226] p-6">
          <p className="text-[#a0a0a0]">
            Connect your wallet to list a sendtag for sale. You must own the sendtag on Send.app to list it here.
          </p>
          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#a0a0a0]">Sendtag</label>
              <input
                type="text"
                placeholder="yoursendtag"
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-4 py-2.5 text-white placeholder-[#6b7280] focus:border-[#25e06d] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#a0a0a0]">Price (USDC or SEND)</label>
              <input
                type="text"
                placeholder="0"
                className="w-full rounded-lg border border-[#2e373a] bg-[#111618] px-4 py-2.5 text-white placeholder-[#6b7280] focus:border-[#25e06d] focus:outline-none"
              />
            </div>
            <button
              type="button"
              className="w-full rounded-lg bg-[#25e06d] px-4 py-3 font-medium text-[#111618] hover:bg-[#1fc55d]"
            >
              List sendtag
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

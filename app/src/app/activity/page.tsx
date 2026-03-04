"use client";

import { AppLayout } from "@/components/AppLayout";

const MOCK_ACTIVITY = [
  { type: "sale", sendtag: "alice", price: "4 USDC", time: "2 hours ago" },
  { type: "listing", sendtag: "vitalik", price: "32 USDC", time: "1 day ago" },
  { type: "sale", sendtag: "gm", price: "32 SEND", time: "2 days ago" },
  { type: "bid", sendtag: "defi", price: "8 USDC", time: "3 days ago" },
];

export default function ActivityPage() {
  return (
    <AppLayout>
      <div className="p-6 lg:p-8">
        <h1 className="mb-6 text-2xl font-bold text-white">Activity</h1>
        <div className="rounded-xl border border-[#2e373a] bg-[#1a2226] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e373a]">
                <th className="px-4 py-3 text-left text-xs font-medium text-[#a0a0a0]">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#a0a0a0]">Sendtag</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#a0a0a0]">Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[#a0a0a0]">Time</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_ACTIVITY.map((item, i) => (
                <tr key={i} className="border-b border-[#2e373a] last:border-0">
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${
                      item.type === "sale" ? "bg-[#25e06d]/20 text-[#25e06d]" :
                      item.type === "listing" ? "bg-[#303e44] text-white" :
                      "bg-[#2e373a] text-[#a0a0a0]"
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white">/{item.sendtag}</td>
                  <td className="px-4 py-3 text-[#a0a0a0]">{item.price}</td>
                  <td className="px-4 py-3 text-[#6b7280]">{item.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}

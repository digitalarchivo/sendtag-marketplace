"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";

function truncateAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function ConnectWallet() {
  const { address, status } = useAccount();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();

  const isConnected = status === "connected";

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono text-[#a0a0a0]">
          {truncateAddress(address)}
        </span>
        <button
          type="button"
          onClick={() => disconnect()}
          className="rounded-lg border border-[#2e373a] bg-[#1a2226] px-4 py-2 text-sm font-medium text-[#a0a0a0] transition-colors hover:border-[#3d4a4f] hover:text-white"
        >
          Disconnect
        </button>
      </div>
    );
  }

  const handleConnect = () => {
    const connector = connectors[0];
    if (connector) connect({ connector });
  };

  return (
    <button
      type="button"
      onClick={handleConnect}
      className="w-full rounded-lg bg-[#25e06d] px-4 py-2.5 text-sm font-medium text-[#111618] transition-colors hover:bg-[#1fc55d]"
    >
      Connect Wallet
    </button>
  );
}

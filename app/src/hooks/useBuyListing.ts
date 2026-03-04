"use client";

import { useCallback, useState } from "react";
import { useAccount, useWriteContract, useConfig } from "wagmi";
import { waitForTransactionReceipt } from "viem/actions";

const ESCROW_ABI = [
  {
    inputs: [
      { name: "listingId", type: "bytes32" },
      { name: "amount", type: "uint256" },
      { name: "paymentToken", type: "address" },
      { name: "seller", type: "address" },
    ],
    name: "depositForBuy",
    outputs: [{ name: "saleId", type: "bytes32" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

const ERC20_ABI = [
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

type Listing = {
  id?: string;
  listing_id?: string;
  listing_id_hex?: string;
  sendtag?: string;
  seller_address?: string;
  price_wei?: string;
  payment_token?: string;
};

const TOKEN_ADDRESSES: Record<string, `0x${string}`> = {
  USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as `0x${string}`,
  SEND: "0xEab49138BA2Ea6dd776220fE26b7b8E446638956" as `0x${string}`,
};

function toBytes32(hex: string): `0x${string}` {
  const h = hex.startsWith("0x") ? hex.slice(2) : hex.replace(/^\\x/, "");
  return `0x${h.padStart(64, "0")}` as `0x${string}`;
}

export function useBuyListing(listing: Listing | undefined) {
  const { address } = useAccount();
  const config = useConfig();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const { writeContractAsync } = useWriteContract();
  const escrowAddress = process.env.NEXT_PUBLIC_ESCROW_ADDRESS as `0x${string}` | undefined;

  const buy = useCallback(async () => {
    if (!listing || !address || !escrowAddress) {
      setError(!escrowAddress ? "Escrow not configured" : "Connect wallet to buy");
      return;
    }

    const listingIdHex = listing.listing_id_hex ?? listing.listing_id;
    if (!listingIdHex) {
      setError("Listing ID missing");
      return;
    }

    const amount = BigInt(listing.price_wei ?? "0");
    const paymentToken = (TOKEN_ADDRESSES[listing.payment_token ?? ""] ??
      listing.payment_token) as `0x${string}`;
    const seller = listing.seller_address as `0x${string}`;

    if (!amount || !paymentToken || !seller) {
      setError("Invalid listing data");
      return;
    }

    setError(null);
    setIsPending(true);

    try {
      const hex =
        typeof listingIdHex === "string"
          ? listingIdHex.replace(/^\\x/, "").replace(/^0x/, "")
          : Buffer.from(listingIdHex as Buffer).toString("hex");

      const approveHash = await writeContractAsync({
        address: paymentToken,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [escrowAddress, amount],
      });

      const client = config.getClient();
      await waitForTransactionReceipt(client, { hash: approveHash });

      await writeContractAsync({
        address: escrowAddress,
        abi: ESCROW_ABI,
        functionName: "depositForBuy",
        args: [toBytes32(hex), amount, paymentToken, seller],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Purchase failed");
    } finally {
      setIsPending(false);
    }
  }, [listing, address, escrowAddress, config, writeContractAsync]);

  return { buy, isPending, error };
}

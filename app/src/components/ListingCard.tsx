import Link from "next/link";

type ListingCardProps = {
  sendtag: string;
  price_wei: string;
  payment_token: string;
  id?: string;
};

function formatPrice(wei: string, decimals = 6): string {
  const value = Number(wei) / 10 ** decimals;
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  if (value >= 0.01) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return value.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

export function ListingCard({
  sendtag,
  price_wei,
  payment_token,
  id,
}: ListingCardProps) {
  const content = (
    <>
      <div className="text-lg font-semibold text-white">
        /{sendtag}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-[#a0a0a0]">
          {formatPrice(price_wei)}
        </span>
        <span
          className={`rounded px-2 py-0.5 text-xs font-medium ${
            payment_token === "USDC"
              ? "bg-[#303e44] text-white"
              : "bg-[#25e06d]/20 text-[#25e06d]"
          }`}
        >
          {payment_token}
        </span>
      </div>
    </>
  );

  if (id) {
    return (
      <Link
        href={`/listings/${id}`}
        className="block rounded-xl border border-[#2e373a] bg-[#1a2226] p-4 transition-all hover:border-[#3d4a4f] hover:shadow-lg hover:shadow-black/20"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="rounded-xl border border-[#2e373a] bg-[#1a2226] p-4">
      {content}
    </div>
  );
}

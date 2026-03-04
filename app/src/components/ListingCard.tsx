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
      <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        /{sendtag}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-zinc-700 dark:text-zinc-300">
          {formatPrice(price_wei)}
        </span>
        <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-600 dark:text-zinc-300">
          {payment_token}
        </span>
      </div>
    </>
  );

  if (id) {
    return (
      <Link
        href={`/listings/${id}`}
        className="block rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
      {content}
    </div>
  );
}

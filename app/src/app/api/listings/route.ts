import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "crypto";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase env: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)");
  }
  return createClient(url, key);
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("status", "active");
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const withHex = (data ?? []).map((row: { listing_id?: Buffer | string }) => ({
      ...row,
      listing_id_hex:
        row.listing_id instanceof Buffer
          ? row.listing_id.toString("hex")
          : typeof row.listing_id === "string"
            ? row.listing_id.replace(/^\\x/, "")
            : null,
    }));
    return NextResponse.json(withHex);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sendtag, seller_address, price_wei, payment_token } = body;

    const missing: string[] = [];
    if (!sendtag || typeof sendtag !== "string") missing.push("sendtag");
    if (!seller_address || typeof seller_address !== "string")
      missing.push("seller_address");
    if (!price_wei || typeof price_wei !== "string") missing.push("price_wei");
    if (!payment_token || typeof payment_token !== "string")
      missing.push("payment_token");

    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing or invalid required fields: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    const bytes = randomBytes(32);
    const listingIdHex = "\\x" + bytes.toString("hex");

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("listings")
      .insert({
        listing_id: listingIdHex,
        sendtag: String(sendtag).trim(),
        seller_address: String(seller_address).trim(),
        price_wei: String(price_wei),
        payment_token: String(payment_token).trim(),
        status: "active",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const listing_id_hex = bytes.toString("hex");
    return NextResponse.json({ ...data, listing_id_hex });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

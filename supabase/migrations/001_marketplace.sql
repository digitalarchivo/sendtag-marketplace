-- Marketplace schema for Sendtag
-- listings, auctions, bids, offers

-- Listings: fixed-price sales
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  seller_address TEXT NOT NULL,
  price_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auctions: bidding sales
CREATE TABLE auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  seller_address TEXT NOT NULL,
  min_bid_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bids: bids on auctions (auction_id matches auctions.auction_id bytes32)
CREATE TABLE bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id BYTEA NOT NULL,
  bidder_address TEXT NOT NULL,
  amount_wei TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Offers: buy offers from buyers
CREATE TABLE offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  buyer_address TEXT NOT NULL,
  amount_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

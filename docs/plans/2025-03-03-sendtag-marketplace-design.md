# Sendtag Marketplace Design

**Date:** 2025-03-03  
**Status:** Proposal for 0xsend adoption  
**Scope:** Full marketplace for Send.app /send tags — listings, fixed-price, auctions, offers, fees

---

## 1. Overview

A marketplace where users can buy, sell, and trade Sendtags (human-readable usernames on Send.app). Current Sendtag ownership lives in Supabase (0xsend). The marketplace adds escrow for payments and requires 0xsend to provide a transfer integration.

---

## 2. Architecture

- **Ownership:** Supabase (0xsend) — source of truth
- **Payments:** On-chain escrow (Base) — USDC and $SEND
- **Listings:** Backend DB (Supabase or PostgreSQL)
- **Transfer:** 0xsend API or Supabase update (proposal)

---

## 3. Contract Spec

### Escrow Contract (on-chain)

| Function | Description |
|----------|-------------|
| `depositForBuy(listingId, amount)` | Buyer deposits USDC or $SEND for a fixed-price listing |
| `depositForAuctionWin(auctionId, amount)` | Winner deposits after auction ends |
| `depositForOffer(offerId, amount)` | Buyer deposits when offer is accepted |
| `releaseToSeller(listingId/auctionId/offerId)` | Backend calls after transfer confirmed; sends sale amount to seller, fee to treasury |
| `refundBuyer(id)` | Refund on timeout or transfer failure |

**Fee:** Configurable % (e.g. 2.5%) to treasury.

---

## 4. Marketplace Logic

| Feature | Flow |
|---------|------|
| **Fixed-price** | List → Buy → Escrow → Transfer → Release |
| **Auction** | Create auction → Bids → Settle → Escrow → Transfer → Release |
| **Offers** | Make offer → Accept → Escrow → Transfer → Release |

**Payment tokens:** USDC and $SEND (seller chooses per listing).

---

## 5. 0xsend Integration Proposal

0xsend would need to implement:

1. **Transfer endpoint** (or equivalent)
   - `POST /api/sendtag/transfer` (or internal service)
   - Params: `sendtag`, `from_address`, `to_address`, `proof` (e.g. tx hash)
   - Effect: Update ownership in Supabase so `to_address` owns the sendtag

2. **Ownership read**
   - API or DB access to verify current owner

3. **Optional: webhook**
   - Notify marketplace when Sendtag transferred outside marketplace (invalidate listings)

---

## 6. Data Flow

```
[Frontend] → [Backend API] → [DB]
                ↓
         [Escrow Contract] ← buyer pays
                ↓
         [Transfer API] ← backend calls (0xsend implements)
                ↓
         [releaseToSeller] ← backend calls after transfer confirmed
```

---

## 7. Tech Stack

- **Frontend:** Next.js, wagmi/viem, Base
- **Backend:** Next API routes or separate service
- **DB:** Supabase (listings, auctions, bids, offers)
- **Network:** Base mainnet

---

## 8. Error Handling

- **Escrow timeout:** Refund buyer if transfer not confirmed within X hours
- **Transfer failure:** Refund buyer; mark listing failed
- **Reorgs:** Wait for N confirmations before treating payment as final

---

## 9. Next Steps

1. Invoke writing-plans to create implementation plan
2. Build escrow contract + deploy to Base testnet
3. Build backend + marketplace UI
4. Draft & share integration proposal with 0xsend

# 0xsend Integration Proposal: Sendtag Marketplace Transfer API

This document describes the integration required from 0xsend to enable the Sendtag Marketplace. The marketplace allows users to buy and sell Sendtags; when a sale completes, the marketplace backend needs to trigger a transfer of the Sendtag from seller to buyer.

---

## Overview

- **Marketplace flow:** Buyer pays → Escrow holds funds → Backend calls transfer API → 0xsend updates ownership in Supabase → Backend releases escrow to seller
- **Ownership:** Supabase remains the source of truth for Sendtag ownership
- **Security:** Transfer must be authorized by proof of payment (e.g. on-chain transaction hash)

---

## 1. Transfer Endpoint

### Request

```
POST /api/sendtag/transfer
Content-Type: application/json
Authorization: Bearer <API_KEY>  (optional; or use other auth)
```

**Body:**

```json
{
  "sendtag": "alice",
  "from_address": "0x1234...abcd",
  "to_address": "0x5678...ef01",
  "proof": "0x<tx_hash_of_escrow_deposit>"
}
```

| Field         | Type   | Description                                              |
|---------------|--------|----------------------------------------------------------|
| `sendtag`     | string | The Sendtag to transfer (without leading slash)          |
| `from_address`| string | Current owner's wallet address (must match Supabase)      |
| `to_address`  | string | New owner's wallet address                               |
| `proof`       | string | Transaction hash proving buyer deposited to escrow       |

### Response

**Success (200):**

```json
{
  "success": true,
  "sendtag": "alice",
  "new_owner": "0x5678...ef01"
}
```

**Error (4xx/5xx):**

```json
{
  "success": false,
  "error": "Transfer failed: from_address does not own sendtag"
}
```

### Behavior

1. Verify `from_address` is the current owner of `sendtag` in Supabase
2. Optionally verify `proof` (tx hash) corresponds to a valid escrow deposit on Base
3. Update Supabase: set owner of `sendtag` to `to_address`
4. Return success

---

## 2. Ownership Read (Optional)

If the marketplace needs to verify ownership before listing or buying:

```
GET /api/sendtag/:sendtag
```

**Response:**

```json
{
  "sendtag": "alice",
  "owner_address": "0x1234...abcd",
  "registered_at": "2025-01-15T12:00:00Z"
}
```

---

## 3. Webhook for External Transfers (Optional)

When a Sendtag is transferred outside the marketplace (e.g. in-app transfer), 0xsend could notify the marketplace to invalidate any active listings for that Sendtag.

```
POST <marketplace_webhook_url>
Content-Type: application/json

{
  "event": "sendtag.transferred",
  "sendtag": "alice",
  "from_address": "0x1234...",
  "to_address": "0x5678...",
  "timestamp": "2025-03-03T12:00:00Z"
}
```

---

## 4. Implementation Notes

- **Idempotency:** If the same transfer request is sent twice (e.g. retry), the second call should succeed (already transferred) rather than error
- **Proof verification:** The marketplace backend can provide the escrow contract address and sale ID; 0xsend could optionally verify on-chain that the deposit occurred before executing the transfer
- **Rate limiting:** Consider rate limits for the transfer endpoint to prevent abuse

---

## 5. Contact

For questions or to coordinate implementation, please open an issue in the [sendtag-marketplace](https://github.com/0xsend/sendtag-marketplace) repository (or equivalent).

# Sendtag Marketplace Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a full marketplace for Send.app Sendtags (listings, fixed-price, auctions, offers, fees) with on-chain escrow and backend orchestration, plus a proposal for 0xsend transfer integration.

**Architecture:** Supabase/DB for listings; Solidity escrow on Base for USDC/$SEND; Next.js frontend + API routes; 0xsend implements transfer API.

**Tech Stack:** Solidity, Foundry, Next.js 14, wagmi/viem, Supabase, Base

---

## Phase 1: Project Setup

### Task 1: Initialize monorepo structure

**Files:**
- Create: `sendtag-marketplace/package.json`
- Create: `sendtag-marketplace/contracts/` (empty)
- Create: `sendtag-marketplace/app/` (empty)
- Create: `sendtag-marketplace/README.md`

**Step 1: Create root package.json**

```json
{
  "name": "sendtag-marketplace",
  "private": true,
  "workspaces": ["contracts", "app"]
}
```

**Step 2: Create README with project overview**

```markdown
# Sendtag Marketplace

Marketplace for Send.app /send tags. See docs/plans/2025-03-03-sendtag-marketplace-design.md
```

**Step 3: Commit**

```bash
git add sendtag-marketplace/
git commit -m "chore: init sendtag marketplace monorepo"
```

---

### Task 2: Initialize Foundry for contracts

**Files:**
- Create: `sendtag-marketplace/contracts/foundry.toml`
- Create: `sendtag-marketplace/contracts/remappings.txt`

**Step 1: Create foundry.toml**

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc = "0.8.24"

[profile.default.fmt]
line_length = 120
```

**Step 2: Run forge init**

Run: `cd sendtag-marketplace/contracts && forge init --no-commit`
Expected: Creates src/, lib/, test/

**Step 3: Add Base chain config to foundry.toml**

```toml
[rpc_endpoints]
base = "${BASE_RPC_URL}"
base_sepolia = "${BASE_SEPOLIA_RPC_URL}"
```

**Step 4: Commit**

```bash
git add sendtag-marketplace/contracts/
git commit -m "chore: init Foundry for escrow contract"
```

---

### Task 3: Initialize Next.js app

**Files:**
- Create: `sendtag-marketplace/app/` (via create-next-app)

**Step 1: Create Next.js app**

Run: `cd sendtag-marketplace && npx create-next-app@latest app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
Accept defaults.

**Step 2: Add wagmi and viem**

Run: `cd sendtag-marketplace/app && npm install wagmi viem @tanstack/react-query`
Expected: Dependencies installed

**Step 3: Commit**

```bash
git add sendtag-marketplace/app/
git commit -m "chore: init Next.js app with wagmi"
```

---

## Phase 2: Escrow Contract

### Task 4: Write Escrow contract interface

**Files:**
- Create: `sendtag-marketplace/contracts/src/ISendtagEscrow.sol`

**Step 1: Create interface**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ISendtagEscrow {
    enum SaleType { FixedPrice, Auction, Offer }

    event DepositForBuy(bytes32 indexed listingId, address buyer, uint256 amount, address paymentToken);
    event ReleaseToSeller(bytes32 indexed saleId, address seller, uint256 amount, uint256 fee);
    event RefundBuyer(bytes32 indexed saleId, address buyer, uint256 amount);

    function depositForBuy(bytes32 listingId, uint256 amount) external;
    function releaseToSeller(bytes32 saleId, SaleType saleType) external;
    function refundBuyer(bytes32 saleId) external;
}
```

**Step 2: Commit**

```bash
git add sendtag-marketplace/contracts/src/ISendtagEscrow.sol
git commit -m "feat(contracts): add escrow interface"
```

---

### Task 5: Implement SendtagEscrow contract

**Files:**
- Create: `sendtag-marketplace/contracts/src/SendtagEscrow.sol`

**Step 1: Write failing test**

Create `sendtag-marketplace/contracts/test/SendtagEscrow.t.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/SendtagEscrow.sol";

contract SendtagEscrowTest is Test {
    SendtagEscrow escrow;
    address usdc = address(0x1);
    address send = address(0x2);
    address treasury = address(0x3);
    address seller = address(0x4);
    address buyer = address(0x5);

    function setUp() public {
        escrow = new SendtagEscrow(treasury, 250); // 2.5%
    }

    function test_depositForBuy_releasesToSellerAfterTransfer() public {
        bytes32 listingId = keccak256("listing1");
        uint256 price = 100e6; // 100 USDC
        vm.deal(buyer, 0);
        // ... mock ERC20 transfer
        // Assert DepositForBuy emitted, then releaseToSeller works
    }
}
```

**Step 2: Run test (expect fail)**

Run: `cd sendtag-marketplace/contracts && forge test`
Expected: FAIL (SendtagEscrow not implemented)

**Step 3: Implement SendtagEscrow**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./ISendtagEscrow.sol";

contract SendtagEscrow is ISendtagEscrow {
    address public treasury;
    uint256 public feeBps; // e.g. 250 = 2.5%

    struct Sale {
        bytes32 listingId;
        address seller;
        address buyer;
        uint256 amount;
        address paymentToken;
        SaleType saleType;
        bool released;
        bool refunded;
    }

    mapping(bytes32 => Sale) public sales;

    constructor(address _treasury, uint256 _feeBps) {
        treasury = _treasury;
        feeBps = _feeBps;
    }

    function depositForBuy(bytes32 listingId, uint256 amount) external {
        // TODO: transferFrom buyer
        // Store sale, emit DepositForBuy
    }

    function releaseToSeller(bytes32 saleId, SaleType saleType) external {
        // TODO: only backend/relayer
        // Transfer (amount - fee) to seller, fee to treasury
        // Emit ReleaseToSeller
    }

    function refundBuyer(bytes32 saleId) external {
        // TODO: only backend/relayer, or after timeout
        // Refund buyer, emit RefundBuyer
    }
}
```

**Step 4: Run test**

Run: `cd sendtag-marketplace/contracts && forge test`
Expected: Tests pass (or minimal pass for structure)

**Step 5: Commit**

```bash
git add sendtag-marketplace/contracts/
git commit -m "feat(contracts): implement SendtagEscrow"
```

---

### Task 6: Complete Escrow with ERC20 transfers

**Files:**
- Modify: `sendtag-marketplace/contracts/src/SendtagEscrow.sol`

**Step 1: Add IERC20 and transfer logic**

- `depositForBuy`: require `IERC20(paymentToken).transferFrom(buyer, address(this), amount)`
- `releaseToSeller`: `transfer(seller, sellerAmount)`, `transfer(treasury, feeAmount)`
- `refundBuyer`: `transfer(buyer, amount)`

**Step 2: Add access control for release/refund (backend only)**

Use `onlyRole(BACKEND_ROLE)` or similar; deployer grants role to backend address.

**Step 3: Run tests**

Run: `forge test`
Expected: PASS

**Step 4: Commit**

```bash
git add sendtag-marketplace/contracts/
git commit -m "feat(contracts): complete escrow ERC20 logic and access control"
```

---

## Phase 3: Backend & Database

### Task 7: Supabase schema for marketplace

**Files:**
- Create: `sendtag-marketplace/supabase/migrations/001_marketplace.sql`

**Step 1: Create migration**

```sql
-- Listings (fixed-price)
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  seller_address TEXT NOT NULL,
  price_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auctions
CREATE TABLE auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  seller_address TEXT NOT NULL,
  min_bid_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bids
CREATE TABLE bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id BYTEA NOT NULL,
  bidder_address TEXT NOT NULL,
  amount_wei TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Offers
CREATE TABLE offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id BYTEA UNIQUE NOT NULL,
  sendtag TEXT NOT NULL,
  buyer_address TEXT NOT NULL,
  amount_wei TEXT NOT NULL,
  payment_token TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 2: Commit**

```bash
git add sendtag-marketplace/supabase/
git commit -m "feat(db): add marketplace schema"
```

---

### Task 8: API routes for listings

**Files:**
- Create: `sendtag-marketplace/app/src/app/api/listings/route.ts`
- Create: `sendtag-marketplace/app/src/app/api/listings/[id]/route.ts`

**Step 1: GET /api/listings — list active listings**

```typescript
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "active");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
```

**Step 2: POST /api/listings — create listing (with auth)**

Add validation: sendtag, seller_address, price, payment_token. Insert into listings.

**Step 3: Commit**

```bash
git add sendtag-marketplace/app/src/app/api/
git commit -m "feat(api): add listings CRUD"
```

---

### Task 9: Transfer integration stub

**Files:**
- Create: `sendtag-marketplace/app/src/lib/transfer.ts`

**Step 1: Create transfer client (stub)**

```typescript
export async function transferSendtag(
  sendtag: string,
  fromAddress: string,
  toAddress: string,
  proof: string
): Promise<{ success: boolean; error?: string }> {
  // Stub: call 0xsend API when implemented
  // const res = await fetch(process.env.SEND_TRANSFER_API!, { method: "POST", body: JSON.stringify({...}) });
  return { success: false, error: "Transfer API not yet implemented" };
}
```

**Step 2: Commit**

```bash
git add sendtag-marketplace/app/src/lib/transfer.ts
git commit -m "feat(api): add transfer stub for 0xsend integration"
```

---

## Phase 4: Frontend

### Task 10: Wallet provider and config

**Files:**
- Create: `sendtag-marketplace/app/src/app/providers.tsx`
- Modify: `sendtag-marketplace/app/src/app/layout.tsx`

**Step 1: Add WagmiProvider with Base config**

```typescript
"use client";
import { WagmiProvider, createConfig, http } from "wagmi";
import { base } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { injected } from "wagmi/connectors";

const config = createConfig({
  chains: [base],
  transports: { [base.id]: http() },
  connectors: [injected()],
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
```

**Step 2: Wrap layout with Providers**

**Step 3: Commit**

```bash
git add sendtag-marketplace/app/src/app/
git commit -m "feat(app): add wagmi provider for Base"
```

---

### Task 11: Marketplace home page

**Files:**
- Create: `sendtag-marketplace/app/src/app/page.tsx`
- Create: `sendtag-marketplace/app/src/components/ConnectWallet.tsx`
- Create: `sendtag-marketplace/app/src/components/ListingCard.tsx`

**Step 1: ConnectWallet button**

Use `useAccount`, `useConnect`, `useDisconnect` from wagmi. Show address when connected.

**Step 2: Fetch and display listings**

`GET /api/listings`, map to ListingCard (sendtag, price, payment token).

**Step 3: Commit**

```bash
git add sendtag-marketplace/app/
git commit -m "feat(app): marketplace home with listings"
```

---

### Task 12: Buy flow (fixed-price)

**Files:**
- Create: `sendtag-marketplace/app/src/app/listings/[id]/page.tsx`
- Create: `sendtag-marketplace/app/src/hooks/useBuyListing.ts`

**Step 1: Listing detail page**

Show sendtag, price, seller. "Buy" button.

**Step 2: useBuyListing hook**

- Approve escrow for payment token
- Call escrow.depositForBuy(listingId, amount)
- Poll backend for transfer completion (or show "pending")

**Step 3: Commit**

```bash
git add sendtag-marketplace/app/
git commit -m "feat(app): buy flow for fixed-price listings"
```

---

## Phase 5: 0xsend Proposal

### Task 13: Write integration proposal doc

**Files:**
- Create: `sendtag-marketplace/docs/0xsend-integration-proposal.md`

**Step 1: Document required API**

- Transfer endpoint spec (method, params, auth)
- Ownership read spec
- Optional webhook for external transfers

**Step 2: Include example request/response**

**Step 3: Commit**

```bash
git add sendtag-marketplace/docs/
git commit -m "docs: add 0xsend integration proposal"
```

---

## Summary

| Phase | Tasks | Deliverables |
|-------|-------|--------------|
| 1 | 1-3 | Monorepo, Foundry, Next.js |
| 2 | 4-6 | SendtagEscrow contract |
| 3 | 7-9 | Supabase schema, API routes, transfer stub |
| 4 | 10-12 | Wallet, listings UI, buy flow |
| 5 | 13 | 0xsend proposal doc |

---

**Plan complete and saved to `docs/plans/2025-03-03-sendtag-marketplace-implementation.md`.**

Two execution options:

1. **Subagent-Driven (this session)** — I dispatch a fresh subagent per task, review between tasks, fast iteration.

2. **Parallel Session (separate)** — Open a new session with executing-plans for batch execution with checkpoints.

Which approach?

# Shopify Storefront API adapter — design

Status: draft for approval · Date: 2026-12-09 · Roadmap item: "Next → Shopify Storefront API adapter"

## Intent and why

Freshcery is a frontend UI kit. Its `CommerceAdapter` is the seam to a backend, but today the only
implementation is the generic REST adapter, which needs someone to build a compatible API first.

The goal is **plug and play for a real Shopify store**: a merchant supplies a store domain and a
public Storefront token and gets a working shop, product pages, cart and a "Checkout" button that
hands off to Shopify's hosted checkout. No server, no login flow, no custom API.

It also proves the contract is backend-neutral, which de-risks the Medusa adapter that follows.

## Goals

- `@freshcery/shopify` package exposing `createShopifyAdapter(options)`.
- Catalog: list products and get one by handle.
- Checkout handoff: local cart lines → Shopify cart → redirect to `checkoutUrl`.
- Configurable mapping from Shopify data to Freshcery's `Product` (category, unit, farmer, badges,
  rating, stock) with sensible defaults, so a store with no setup still renders.
- Capability-aware UI: pages that a backend cannot serve (orders, tracking) hide instead of break.
- Works in browser and on the server (Next.js RSC, Astro). Zero runtime dependencies (`fetch` +
  GraphQL strings).
- A Next.js example switch (`NEXT_PUBLIC_COMMERCE_PROVIDER=shopify`) and docs.

## Non-goals

- Orders, order history and delivery tracking (follow-up B below).
- Customer accounts, login, saved addresses.
- Variant picker UI, bundles, subscriptions, selling plans.
- Persistent server-side Shopify cart sync across devices.
- Reviews import beyond reading a metafield.
- Enforcing delivery time slots (Shopify cannot do this without an app or Shipping Function).
- Admin API usage of any kind.

## Anti-goals

- Requiring any server component or secret for the v1 happy path. The token is the public
  Storefront token only.
- Breaking the REST adapter or existing `Order`-based pages for current users.
- Pulling a GraphQL client or the Shopify SDK into core.

## Constraints (from the Storefront API and the codebase)

- Storefront API has **no order creation or order listing**. Checkout is a redirect to
  `cart.checkoutUrl`; confirmation is Shopify's page.
- Prices arrive as decimal strings (`"6.50"`) with a currency code. Freshcery uses integer minor
  units (`priceCents`), and `formatMoney` already handles per-currency digits. Conversion must use
  the currency's fraction digits (JPY = 0), not a hardcoded 100.
- Metafields are only readable if the merchant has granted Storefront access to the definition.
- `quantityAvailable` needs the `unauthenticated_read_product_inventory` scope; otherwise stock is
  unknown.
- Core's cart (`packages/core/src/cart.ts`) is local-first, keyed by `product.id`, stores whole
  `Product` objects, and clamps quantity to `min(maxQuantity, product.stock)`.
- The core package is zero-dependency and published; the REST adapter and `CommerceAdapter` types
  are public API, so changes must be additive.
- Storefront API versions are dated and deprecate on a schedule; the version must be configurable.

## Approaches considered

1. **A — Catalog + cart + hosted-checkout handoff (chosen).** Smallest surface that is truly plug
   and play. Trade-off: post-purchase experience (confirmation, tracking) is Shopify's.
2. **B — A plus Customer Account API.** Adds order history and tracking. Needs OAuth and a server
   route for token exchange, so it is not plug and play. Deferred as a follow-up.
3. **C — Shopify for catalog only, REST adapter for everything else.** Least work, but still
   requires a custom backend for cart and checkout, defeating the purpose. Rejected.

Package placement: a separate `@freshcery/shopify` package rather than inside core, keeping core
zero-dependency and giving Medusa a pattern to copy. (Builder's call to revisit only if a
core-level generic GraphQL helper turns out to be needed.)

## Design

### 1. Contract change in core (additive)

```ts
export interface CheckoutLine { productId: string; quantity: number }

export interface CheckoutSession {
  /** Redirect the browser here to complete payment. */
  url: string;
  /** Lines dropped because the variant is gone or unavailable. */
  removedProductIds?: string[];
  /** Authoritative totals from the backend, for display before redirect. */
  subtotalCents?: number;
  currency?: string;
}

export interface CommerceCapabilities {
  orders: boolean;        // createOrder / getOrder / listOrders usable
  hostedCheckout: boolean;// createCheckout usable
}

export interface CommerceAdapter {
  listProducts(): Promise<Product[]>;
  getProduct?(slug: string): Promise<Product | null>;
  createCheckout?(lines: CheckoutLine[], options?: { note?: string; attributes?: Record<string,string> }): Promise<CheckoutSession>;
  createOrder?(...)  getOrder?(...)  listOrders?(...)   // become optional
  readonly capabilities?: CommerceCapabilities;          // absent => legacy full-order behaviour
}
```

- The REST adapter sets `capabilities = { orders: true, hostedCheckout: false }`; behaviour is
  unchanged.
- Making order methods optional is a type-level change for implementers only; to avoid a breaking
  release, the exact typing (optional vs. a discriminated union) is left to the builder, with the
  constraint that existing REST-adapter callers compile unchanged.
- Add a small helper `supports(adapter, "orders")` so UI code does not poke at optional methods.

### 2. `@freshcery/shopify`

```ts
createShopifyAdapter({
  domain: "my-store.myshopify.com",
  storefrontToken: "…",
  apiVersion: "2026-10",         // configurable, sensible default
  country: "GB", language: "EN", // @inContext for localized prices
  fetchImpl?: typeof fetch,
  mapping?: ShopifyMapping,
}): CommerceAdapter
```

- **Transport:** POST `https://{domain}/api/{version}/graphql.json` with
  `X-Shopify-Storefront-Access-Token`. GraphQL errors and user errors map to the existing
  `CommerceError`. Throttling/5xx are surfaced, not silently retried in v1.
- **Queries:** `products` (cursor-paginated, loops until done or a configurable cap),
  `productByHandle`, `nodes` (cart revalidation) and `cartCreate` for checkout.
- **Capabilities:** `{ orders: false, hostedCheckout: true }`.

### 3. Mapping Shopify → `Product`

| Product field | Default source | Override |
|---|---|---|
| `id` | default variant GID (cart key and `merchandiseId`) | — |
| `slug` | product `handle` | — |
| `name`, `description` | `title`, `description` | — |
| `priceCents`, `currency` | variant `price` (via fraction digits) | — |
| `compareAtCents` | variant `compareAtPrice` | — |
| `image`, `imageAlt` | `featuredImage` | — |
| `category` | first matching collection/`productType` via `mapping.category`; fallback `pantry` | function or table |
| `unit` | metafield `mapping.unit` else variant title else `"each"` | metafield key |
| `farmer` | `vendor` | metafield key |
| `badges` | tags matching known badge ids; `sale` derived from compare-at; `low-stock` from stock | table |
| `rating`, `reviewCount` | metafield pair if configured, else `0` / `0` (UI hides at 0) | metafield keys |
| `stock` | `quantityAvailable` if present; else `availableForSale ? maxQuantity : 0` | — |

Decisions on variants: **v1 maps each Shopify product to one Freshcery `Product` using its first
available variant.** Multi-variant products work but only expose that variant; a variant picker is
a non-goal. The mapping function is injectable (`mapping.toProduct`) for stores that need full
control.

### 4. Cart and checkout flow

- The local cart remains the UI source of truth (no change to `CartStore`).
- "Checkout" in shopify mode calls `adapter.createCheckout(lines)`: `cartCreate` with
  `lines: [{ merchandiseId, quantity }]`, optional `note` and `attributes`, then
  `window.location.assign(checkoutUrl)`.
- Shopify's returned prices are authoritative. If its subtotal differs from the local cart, the
  session returns the authoritative subtotal so the UI can warn before redirect (v1: surface in the
  result; showing the warning UI is the builder's call).
- Delivery window preference, if the storefront collects one, is sent as cart `attributes` and
  documented as informational only.
- **Stale carts:** `createCheckout` first re-fetches the cart's variant GIDs (`nodes(ids:)`). Lines
  whose variant no longer exists or is unavailable are dropped and reported in the result
  (`CheckoutSession.removedProductIds`), and quantities are clamped to current availability. The UI
  shows a notice and removes those lines from the local cart before redirecting. Shopify cart errors
  (e.g. quantity exceeds inventory) surface as `CommerceError` with the user-error message.
- Cart is not persisted on Shopify between visits; a new Shopify cart is created per checkout
  attempt. Cheap and stateless; revisit when logged-in carts (follow-up B) land.

### 5. UI behaviour when `orders` is unsupported

- Next example: hide Account → Orders, order detail, and tracking routes/links; `/checkout` becomes
  a cart summary with a "Continue to secure checkout" button instead of the address/payment form.
- Only the Next example calls `createOrder` (verified: `CheckoutView.tsx`); the React, Vue and Astro
  packages and the other examples never touch the adapter, so no change is needed there.
- The existing address/payment/delivery-slot form components stay in the codebase untouched and are
  still used in REST mode. In shopify mode the cart UI calls `createCheckout` on the existing
  `commerce` singleton in `examples/next/lib/commerce.ts`, which selects the adapter from
  `NEXT_PUBLIC_COMMERCE_PROVIDER`. Delivery-window attributes are sent only if a slot has been
  chosen; the shopify-mode summary does not add a slot picker.

### 6. Testing

- Unit tests (vitest, same as core) with a stubbed `fetch`: mapping defaults and overrides, money
  conversion incl. zero-decimal currencies, pagination, GraphQL error → `CommerceError`,
  `cartCreate` payload, user-errors path.
- Contract tests: REST adapter still passes existing `commerce.test.ts`.
- Manual verification against a real dev store (Shopify development store) documented as a
  checklist, since CI cannot hold a token. Optional: record a few real responses as fixtures.

### 7. Docs and release

- `docs/shopify.md`: setup (create a headless/custom-app token, required scopes, exposing
  metafields), config reference, mapping examples, limitations.
- README roadmap: tick the item, add "Shopify orders & tracking (Customer Account API)" under Next.
- `docs/architecture.md` adapter section updated; CHANGELOG entry; package published via the
  existing trusted-publishing flow as `@freshcery/shopify`.

## Follow-up B (roadmap, not in this design)

Customer Account API (OAuth + PKCE, server route for token exchange) to enable `listOrders`,
`getOrder` and tracking for logged-in customers, flipping `capabilities.orders` to true when
configured. Will get its own design.

## Calls I made (settled, flag if you disagree)

- **Currency:** the product's own `currency` (from Shopify, shaped by `country`) wins over adapter
  options; adapter `currency` is only the cart's display default for an empty cart. Carts are
  single-currency per `country` setting; changing country mid-session is out of scope.
- **Stock:** when `quantityAvailable` is hidden, `stock = availableForSale ? maxStock : 0` where
  `maxStock` is an adapter option (default 24, matching core's `maxQuantity`). Shopify enforces real
  inventory at checkout.
- **Search:** not in v1. Client-side filtering over `listProducts` is enough for catalogs this size;
  no `searchProducts` contract method is added. (Removed from Goals.)
- **Pagination:** `listProducts` fetches pages of 100 up to a `maxProducts` cap (default 500).
  Larger catalogs need cursor parameters, a future contract change, documented as a limit.
- **Categories:** `CategoryId` stays a closed union in v1. Unmapped products fall back to `pantry`;
  loosening the union is a separate change.
- **API version:** pinned as a constant in the package and overridable; the builder picks the latest
  stable at implementation time. `2026-10` in the example is a placeholder.
- **CORS:** Storefront API with a public token is designed for browser calls; no proxy needed.

## Left to the builder

- Exact typing of the optional order methods and capability helper, as long as the REST adapter's
  public surface stays source-compatible.
- Default `apiVersion` (latest stable at implementation time).
- How the pre-redirect price-mismatch warning is shown.
- File layout inside `packages/shopify` (mirror `packages/react` build setup).

## Open assumptions (mine, correct me)

- Public package name `@freshcery/shopify` under the existing npm scope.
- Currency/locale come from adapter options, not from the Shopify shop settings.
- One default variant per product is acceptable for v1.
- Non-goal addition: search and cursor-paginated catalogs beyond the cap.

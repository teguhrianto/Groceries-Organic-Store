# Shopify Storefront API Adapter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `@freshcery/shopify`, an adapter that lets the Freshcery UI run on a Shopify store (catalog, cart, hosted-checkout handoff) with only a domain and a public Storefront token.

**Architecture:** Extend core's `CommerceAdapter` additively (optional order methods, `createCheckout`, capability flags). A new zero-dependency package implements it with `fetch` + GraphQL strings. The Next example selects the adapter via env and gates order/tracking UI on capabilities.

**Tech Stack:** TypeScript 7 (strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`), vitest 5 (node env), pnpm workspaces, Next.js 16 example. Tests use a stubbed `fetch`; no network.

**Spec:** `docs/superpowers/specs/2026-12-09-shopify-storefront-adapter-design.md`

## Global Constraints

- `@freshcery/core` stays zero-dependency; `@freshcery/shopify` has only `@freshcery/core` (`workspace:^`) as a dependency and no GraphQL client or Shopify SDK.
- Contract changes in core are additive: existing `createRestCommerceAdapter` callers must compile and `packages/core/test/commerce.test.ts` must pass unchanged.
- Money is integer minor units, converted with the currency's fraction digits (JPY = 0), never a hardcoded 100 and never float multiplication.
- Storefront API auth header: `X-Shopify-Storefront-Access-Token`; endpoint `https://{domain}/api/{apiVersion}/graphql.json`; `apiVersion` is configurable with a pinned default constant (`DEFAULT_API_VERSION`, `"2026-10"` as the starting value; confirm it exists in Shopify's release docs when implementing).
- All failures surface as `CommerceError(message, status, details)`; network failure status is `0`.
- Defaults from the spec: `maxStock` 24, `maxProducts` 500, page size 100, unmapped category falls back to `"pantry"`, `CategoryId` stays a closed union.
- v1 uses the first available variant per product; no search method, no variant picker, no orders/accounts (Customer Account API is a separate follow-up).
- Package version is lockstep with the repo (`2.0.4`); license MIT, author "Teguh Rianto", same `publishConfig`/repository fields as `packages/react/package.json`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

Failure modes the spec implies that no feature task would otherwise test (each is pinned by a test in the owning task):

1. Float-unsafe prices: `"0.29"` must become `29`, `"19.99"` → `1999` (Task 2).
2. Shopify returns HTTP 200 with a top-level `errors` array, or 401/429: must become `CommerceError`, not an empty catalog (Task 3).
3. Product with no variants, no image, null description, or `compareAtPrice <= price`: skipped or sanitized, never a crash or a bogus "sale" (Task 4).
4. A persisted local cart from the REST demo (ids like `p-heirloom-tomatoes`) hits `createCheckout` after switching providers: those lines are reported as removed, not sent to Shopify (Task 5).
5. Every line unavailable / empty cart: no `cartCreate` call is made and a `CommerceError` is thrown (Task 5).
6. Shopify products have no reviews: rating `0` / reviewCount `0` must not render "0.0 (0)" stars or JSON-LD `aggregateRating` (Task 1).
7. `domain` supplied as `https://shop.example.com/` is normalized (Task 3).

## File Structure

| File | Responsibility |
|---|---|
| `packages/core/src/commerce.ts` (modify) | New checkout/capability types, `supports()`, typed REST adapter |
| `packages/core/src/markup.ts` (modify) | Hide rating when `reviewCount` is 0 |
| `packages/shopify/src/money.ts` | `toMinorUnits` |
| `packages/shopify/src/client.ts` | GraphQL transport, error mapping, domain normalization |
| `packages/shopify/src/mapping.ts` | Shopify node types, `ShopifyMapping`, `mapProduct` |
| `packages/shopify/src/queries.ts` | GraphQL documents (`buildProductsQuery`, `buildProductByHandleQuery`, `VARIANTS_QUERY`, `CART_CREATE_MUTATION`) |
| `packages/shopify/src/adapter.ts` | `createShopifyAdapter` (listProducts, getProduct, createCheckout) |
| `packages/shopify/src/index.ts` | Public exports |
| `examples/next/lib/commerce.ts`, `lib/catalog.ts` (modify/create) | Provider switch; async catalog loaders |
| `examples/next/app/components/ShopifyCheckoutView.tsx`, `StoreCartProvider.tsx` (create) | Handoff UI; env-driven cart currency |
| `docs/shopify.md` (create) + README/architecture/CHANGELOG | Documentation |

---

### Task 1: Core contract — checkout, capabilities, rating hiding

**Files:**
- Modify: `packages/core/src/commerce.ts` (types ~line 100-110, `createRestCommerceAdapter` return)
- Modify: `packages/core/src/markup.ts:99`
- Modify: `examples/next/app/products/[slug]/page.tsx:56-57,114-118` (JSON-LD and rating row)
- Test: `packages/core/test/commerce.test.ts`, `packages/core/test/markup.test.ts`

**Interfaces:**
- Produces (all exported from `@freshcery/core`):
  - `CheckoutLine { productId: string; quantity: number }`
  - `CheckoutOptions { note?: string; attributes?: Record<string, string> }`
  - `CheckoutSession { url: string; removedProductIds?: string[]; subtotalCents?: number; currency?: string }`
  - `CommerceCapabilities { orders: boolean; hostedCheckout: boolean }`
  - `CommerceAdapter` with `listProducts()` required and `getProduct?(slug)`, `createCheckout?(lines, options?)`, `createOrder?`, `getOrder?`, `listOrders?`, `readonly capabilities?`
  - `OrderCapableAdapter`, `CheckoutCapableAdapter` (intersection types with the optional methods made required)
  - `supports(adapter, "orders"): adapter is OrderCapableAdapter` and `supports(adapter, "hostedCheckout"): adapter is CheckoutCapableAdapter` (overloads)
  - `createRestCommerceAdapter(options)` now returns `OrderCapableAdapter & { readonly capabilities: { orders: true; hostedCheckout: false } }`

- [ ] **Step 1: Write failing tests** in `commerce.test.ts`:
  - `supports returns true for orders on the REST adapter and false for hostedCheckout`
  - `supports treats an adapter without capabilities but with createOrder as orders-capable` (legacy behaviour)
  - `supports returns false when the capability flag is true but the method is missing`
  - `createRestCommerceAdapter(...).createOrder is callable without a non-null assertion` (a type-level check: call it in the test body and let `pnpm typecheck` prove it compiles)
  In `markup.test.ts`: `product card omits the rating when reviewCount is 0` (render a product with `rating: 0, reviewCount: 0`, assert the HTML does not contain `fc-rating`) and `product card still shows the rating when reviewCount > 0`.
- [ ] **Step 2: Run** `pnpm --filter @freshcery/core test` — Expected: new tests FAIL (`supports` not exported; rating still rendered).
- [ ] **Step 3: Implement** the types and `supports` in `commerce.ts` exactly per the Interfaces block. `supports` is true when `adapter.capabilities?.[feature]` is true, or (for `"orders"` only, when `capabilities` is absent) `typeof adapter.createOrder === "function"`; in both cases the corresponding method(s) must exist. Set `capabilities` on the object returned by `createRestCommerceAdapter`.
- [ ] **Step 4: Implement rating hiding:** in `markup.ts:99` render the `fc-rating` span only when `product.reviewCount > 0`. In `examples/next/app/products/[slug]/page.tsx`, render the rating row and the JSON-LD `aggregateRating` only when `product.reviewCount > 0`.
- [ ] **Step 5: Run** `pnpm --filter @freshcery/core test && pnpm typecheck` — Expected: all PASS (this also proves `CheckoutView.tsx`'s `commerce.createOrder(...)` still compiles against the REST adapter type; if `examples/next/lib/commerce.ts` now types `commerce` as the wider `CommerceAdapter`, that is fixed in Task 6).
- [ ] **Step 6: Commit** `feat(core): add checkout handoff and capability flags to CommerceAdapter`

---

### Task 2: `@freshcery/shopify` package scaffold + money conversion

**Files:**
- Create: `packages/shopify/{package.json,tsconfig.json,tsconfig.build.json,vitest.config.ts,README.md,LICENSE}`, `packages/shopify/src/{money.ts,index.ts}`
- Test: `packages/shopify/test/money.test.ts`
- Modify: root `package.json` `test` script

**Interfaces:**
- Produces: `toMinorUnits(amount: string, currencyCode: string): number` in `money.ts`, re-exported from `index.ts`.

- [ ] **Step 1: Scaffold.** `package.json` mirrors `packages/react/package.json` (name `@freshcery/shopify`, version `2.0.4`, `files: ["dist"]`, `build: tsc -p tsconfig.build.json`, `typecheck`, `test: vitest run`, dependency `@freshcery/core: workspace:^`, devDependencies `typescript 7.0.2` and `vitest 5.1.2`, no peer deps, `directory: packages/shopify`). Copy tsconfig/vitest config shape from `packages/core` (`include` has `src` and `test`). Copy `LICENSE` from `packages/react`. README is a placeholder heading (filled in Task 8). Run `pnpm install`.
- [ ] **Step 2: Root script.** Change root `test` to `pnpm --filter @freshcery/core --filter @freshcery/shopify test`.
- [ ] **Step 3: Write failing tests** in `money.test.ts`:
  - `toMinorUnits("19.99", "GBP") === 1999`, `toMinorUnits("0.29", "GBP") === 29`, `toMinorUnits("6.5", "GBP") === 650`, `toMinorUnits("6", "GBP") === 600`
  - `toMinorUnits("1500", "JPY") === 1500` (zero-decimal) and `toMinorUnits("1500.0", "JPY") === 1500`
  - `toMinorUnits("1.234", "KWD") === 1234` (three-decimal)
  - `toMinorUnits("1.005", "GBP") === 101` (rounds half up beyond the currency's digits)
- [ ] **Step 4: Run** `pnpm --filter @freshcery/shopify test` — Expected: FAIL (module missing).
- [ ] **Step 5: Implement `toMinorUnits`**: read fraction digits from `new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits`, then do decimal-string arithmetic (split on `.`, pad or round the fractional part to `digits`, combine as integers) — no `parseFloat * 10**n`. Throw `RangeError` for non-numeric input. Export from `index.ts`.
- [ ] **Step 6: Run** `pnpm --filter @freshcery/shopify test && pnpm --filter @freshcery/shopify typecheck` — Expected: PASS.
- [ ] **Step 7: Commit** `feat(shopify): scaffold package and add minor-unit conversion`

---

### Task 3: GraphQL transport and error mapping

**Files:**
- Create: `packages/shopify/src/client.ts`
- Modify: `packages/shopify/src/index.ts`
- Test: `packages/shopify/test/client.test.ts`

**Interfaces:**
- Consumes: `CommerceError` from `@freshcery/core`.
- Produces:
  - `DEFAULT_API_VERSION: string`
  - `interface StorefrontClientOptions { domain: string; storefrontToken: string; apiVersion?: string; country?: string; language?: string; fetchImpl?: typeof fetch }`
  - `interface StorefrontClient { query<T>(document: string, variables?: Record<string, unknown>): Promise<T> }` (resolves to the response's `data`)
  - `createStorefrontClient(options: StorefrontClientOptions): StorefrontClient`
  - Contract for documents: every operation declares `$country: CountryCode, $language: LanguageCode` and uses `@inContext(country: $country, language: $language)`; the client always merges `country` and `language` (value or `null`) into the variables.

- [ ] **Step 1: Write failing tests** with a stubbed `fetchImpl` (`vi.fn`), asserting:
  - `posts JSON to https://shop.example.com/api/<version>/graphql.json with the token header` (also asserts `Content-Type: application/json`, method POST, body contains `query` and `variables`)
  - `normalizes a domain given as "https://Shop.Example.com/"` to the same URL (Review Focus 7)
  - `merges country and language into variables`, and sends `null` for both when unset
  - `returns data on success`
  - `throws CommerceError with status 0 when fetch rejects`
  - `throws CommerceError with the HTTP status for 401 and 429 responses`
  - `throws CommerceError(status 502) with errors in details when a 200 response has a top-level errors array` (Review Focus 2)
- [ ] **Step 2: Run** `pnpm --filter @freshcery/shopify test client` — Expected: FAIL.
- [ ] **Step 3: Implement `createStorefrontClient`.** Normalize the domain by stripping protocol and trailing slashes and lowercasing the host. GraphQL `errors` message = first error's `message`. No retries.
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `feat(shopify): add Storefront API GraphQL client`

---

### Task 4: Product mapping and catalog (`listProducts`, `getProduct`)

**Files:**
- Create: `packages/shopify/src/{mapping.ts,queries.ts,adapter.ts}`
- Modify: `packages/shopify/src/index.ts`
- Test: `packages/shopify/test/mapping.test.ts`, `packages/shopify/test/catalog.test.ts`, fixtures in `packages/shopify/test/fixtures.ts`

**Interfaces:**
- Consumes: `StorefrontClient`, `createStorefrontClient`, `toMinorUnits`; core `Product`, `CategoryId`, `ProductBadge`, `CommerceAdapter`, `CommerceCapabilities`.
- Produces:
  - `interface ShopifyProductNode` — the shape the queries return: `id, handle, title, description, vendor, tags: string[], productType, availableForSale, featuredImage: {url, altText} | null, collections.nodes[].handle, variants.nodes[]` (each `id, title, availableForSale, quantityAvailable?: number | null, price: {amount, currencyCode}, compareAtPrice: {amount, currencyCode} | null`), plus aliased metafields `unit`, `rating`, `ratingCount`, `notes` as `{ value: string } | null`.
  - `interface ShopifyMapping { category?: Record<string, CategoryId> | ((node: ShopifyProductNode) => CategoryId | undefined); metafields?: { unit?: string; rating?: string; ratingCount?: string; notes?: string }; toProduct?: (node: ShopifyProductNode, defaults: Product) => Product }` where metafield values are `"namespace.key"` strings.
  - `interface MapContext { mapping: ShopifyMapping; readInventory: boolean; maxStock: number }`
  - `mapProduct(node: ShopifyProductNode, context: MapContext): Product | null` (null when the node has no variants)
  - `buildProductsQuery(mapping: ShopifyMapping, readInventory: boolean): string` (variables `$first: Int!`, `$after: String`), `buildProductByHandleQuery(mapping, readInventory): string` (variable `$handle: String!`). `quantityAvailable` is selected only when `readInventory` is true; each configured metafield becomes `alias: metafield(namespace:, key:) { value }`.
  - `interface ShopifyAdapterOptions extends StorefrontClientOptions { mapping?: ShopifyMapping; readInventory?: boolean /* default false */; maxStock?: number /* 24 */; maxProducts?: number /* 500 */ }`
  - `createShopifyAdapter(options: ShopifyAdapterOptions): CommerceAdapter & { capabilities: { orders: false; hostedCheckout: true } }` — this task implements `listProducts` and `getProduct`; Task 5 adds `createCheckout`.

- [ ] **Step 1: Write failing mapping tests** (`mapping.test.ts`), one `it` each, with fixture nodes:
  - `maps core fields`: `id` is the chosen variant GID, `slug` = handle, `priceCents` via `toMinorUnits`, `currency` from the variant, `farmer` = vendor, `image`/`imageAlt` from `featuredImage`
  - `uses the first available variant, else the first variant (stock 0)`
  - `returns null when there are no variants` (Review Focus 3)
  - `omits compareAtCents when compareAtPrice <= price` and `sets compareAtCents plus the "sale" badge when higher` (Review Focus 3)
  - `falls back to empty image strings and "" description when null` (Review Focus 3)
  - `category: matches collection handle, then productType, then a tag, against CategoryId or the mapping table; falls back to "pantry"`; function form is honoured
  - `unit: configured metafield, else the variant title unless it is "Default Title", else "each"`
  - `badges: tags matching ProductBadge ids (case-insensitive) plus derived sale`; `"featured"` tag sets `featured: true`
  - `stock: quantityAvailable when readInventory; else availableForSale ? maxStock : 0`; `low-stock` badge when readInventory and `0 < stock <= 5`
  - `rating: parses a plain number or a JSON {"value": "4.5"} metafield; defaults to 0 / 0`
  - `toProduct override receives defaults and its result is returned`
- [ ] **Step 2: Write failing catalog tests** (`catalog.test.ts`) using a stubbed `fetchImpl`:
  - `listProducts pages 100 at a time following pageInfo.endCursor until hasNextPage is false`
  - `listProducts stops at maxProducts` (e.g. `maxProducts: 150` with 2 full pages returns 150)
  - `listProducts skips nodes with no variants`
  - `getProduct returns null when productByHandle is null`
  - `capabilities are { orders: false, hostedCheckout: true }`
  - `createShopifyAdapter has no createOrder, getOrder or listOrders`
- [ ] **Step 3: Run** `pnpm --filter @freshcery/shopify test` — Expected: new tests FAIL.
- [ ] **Step 4: Implement** `mapping.ts`, `queries.ts`, `adapter.ts` per the Interfaces block; export `createShopifyAdapter`, `ShopifyAdapterOptions`, `ShopifyMapping`, `ShopifyProductNode`, `mapProduct`, `DEFAULT_API_VERSION` from `index.ts`.
- [ ] **Step 5: Run** `pnpm --filter @freshcery/shopify test && pnpm --filter @freshcery/shopify typecheck` — Expected: PASS.
- [ ] **Step 6: Commit** `feat(shopify): map Shopify products and implement catalog queries`

---

### Task 5: Checkout handoff (`createCheckout`)

**Files:**
- Modify: `packages/shopify/src/queries.ts`, `packages/shopify/src/adapter.ts`
- Test: `packages/shopify/test/checkout.test.ts`

**Interfaces:**
- Consumes: Task 4's adapter, client; core `CheckoutLine`, `CheckoutOptions`, `CheckoutSession`.
- Produces: `VARIANTS_QUERY` (`nodes(ids: $ids) { ... on ProductVariant { id availableForSale quantityAvailable? } }`; `quantityAvailable` only selected when `readInventory`, so export it as `buildVariantsQuery(readInventory: boolean): string`) and `CART_CREATE_MUTATION` (`cartCreate(input: $input) { cart { checkoutUrl cost { subtotalAmount { amount currencyCode } } } userErrors { field message } }`); `createCheckout(lines: CheckoutLine[], options?: CheckoutOptions): Promise<CheckoutSession>` on the adapter.

Behaviour to implement:
1. Empty `lines` → throw `CommerceError("Your basket is empty.", 400)` before any request.
2. One `nodes` request for all `productId`s. A `null` node, or `availableForSale === false`, puts the id in `removedProductIds`. When `readInventory` and `quantityAvailable` is a number, clamp the quantity to it (a clamp to 0 counts as removed).
3. If no lines remain → throw `CommerceError("None of the items in your basket are available.", 409, { removedProductIds })` without calling `cartCreate`.
4. `cartCreate` with `lines: [{ merchandiseId, quantity }]`, `note`, and `attributes` mapped from `Record<string,string>` to `[{ key, value }]`. Non-empty `userErrors` → `CommerceError` with the messages joined by `"; "`, status `422`, `userErrors` in details.
5. Return `{ url: checkoutUrl, subtotalCents: toMinorUnits(subtotal.amount, subtotal.currencyCode), currency: subtotal.currencyCode, removedProductIds }` (`removedProductIds` omitted when empty).

- [ ] **Step 1: Write failing tests** with a stubbed `fetchImpl` that answers by inspecting the `query` string:
  - `empty lines throws and makes no request` (Review Focus 5)
  - `sends cartCreate with merchandiseId/quantity, note and attributes as key/value pairs`
  - `returns url, subtotalCents (e.g. "12.50" GBP → 1250) and currency`
  - `unknown and unavailable variants are reported in removedProductIds and not sent to cartCreate`
  - `REST-demo ids such as "p-heirloom-tomatoes" resolve to null nodes and are removed` (Review Focus 4)
  - `all lines unavailable throws a 409 CommerceError and never calls cartCreate` (Review Focus 5)
  - `quantity is clamped to quantityAvailable when readInventory is true`, and `quantityAvailable is not requested when readInventory is false` (assert on the query text)
  - `userErrors become a 422 CommerceError`
- [ ] **Step 2: Run** `pnpm --filter @freshcery/shopify test checkout` — Expected: FAIL.
- [ ] **Step 3: Implement** per the behaviour list above.
- [ ] **Step 4: Run** `pnpm --filter @freshcery/shopify test && pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(shopify): create Shopify carts and hand off to hosted checkout`

---

### Task 6: Next example — provider switch and catalog loaders

**Files:**
- Modify: `examples/next/lib/commerce.ts`, `examples/next/app/page.tsx:33`, `examples/next/app/shop/page.tsx:64`, `examples/next/app/products/[slug]/page.tsx:27,42,46`, `examples/next/app/sitemap.ts`, `examples/next/app/layout.tsx`, `examples/next/package.json`
- Create: `examples/next/lib/catalog.ts`, `examples/next/app/components/StoreCartProvider.tsx`, `examples/next/.env.example`

**Interfaces:**
- Consumes: `createShopifyAdapter`, `supports`, core `products`, `getProduct`, `categories`.
- Produces:
  - `commerce: CommerceAdapter` in `lib/commerce.ts`, chosen by `NEXT_PUBLIC_COMMERCE_PROVIDER` (`"rest"` default | `"shopify"`); Shopify reads `NEXT_PUBLIC_SHOPIFY_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`, optional `NEXT_PUBLIC_SHOPIFY_COUNTRY` / `_LANGUAGE`, and throws a clear error at module load if domain/token are missing. Also `isShopify: boolean`.
  - `lib/catalog.ts`: `loadProducts(): Promise<Product[]>` (static `products` in REST mode, `commerce.listProducts()` in Shopify mode, wrapped in React `cache()`), `loadProduct(slug): Promise<Product | undefined>`, `loadFeatured(limit): Promise<Product[]>` (items with `featured`, else the first `limit`), `loadRelated(product, limit): Promise<Product[]>`, `filterProducts(items, { category, query }): Product[]` (same matching as core's `searchProducts`, over the passed list).
  - `StoreCartProvider` (client): wraps `CartProvider` with a module-level `createCart({ currency, locale })` using `NEXT_PUBLIC_STORE_CURRENCY` (default `"GBP"`) and `NEXT_PUBLIC_STORE_LOCALE` (default `"en-GB"`).

- [ ] **Step 1: Add `@freshcery/shopify: workspace:^`** to the example's dependencies; `pnpm install`.
- [ ] **Step 2: Implement `lib/commerce.ts`.** Keep the REST adapter as-is for `"rest"`. Because `commerce` is now typed `CommerceAdapter`, update `CheckoutView.tsx:239` to guard with `if (!supports(commerce, "orders")) throw new Error("This storefront does not create orders.")` before `commerce.createOrder(...)` so it still compiles.
- [ ] **Step 3: Implement `lib/catalog.ts`** and switch the home, shop, product, related-products and sitemap code to it (home `getFeaturedProducts` → `loadFeatured(4)`; shop uses `filterProducts(await loadProducts(), …)` replacing `searchProducts`/`getProductsByCategory`; product page `getProduct`/`getRelatedProducts` → `loadProduct`/`loadRelated`; sitemap `products` → `loadProducts()`). `generateStaticParams`/`generateMetadata` in the product page must use the same loaders. In REST mode behaviour is identical to today.
- [ ] **Step 4: Implement `StoreCartProvider`** and use it in `layout.tsx` in place of `<CartProvider>`.
- [ ] **Step 5: Add `.env.example`** documenting all env vars above.
- [ ] **Step 6: Verify REST mode unchanged:** `pnpm build:packages && pnpm typecheck && pnpm --filter @freshcery/next build` — Expected: success; `pnpm dev:next` shop, product, cart and checkout pages render as before.
- [ ] **Step 7: Verify Shopify mode:** with `NEXT_PUBLIC_COMMERCE_PROVIDER=shopify` and a Shopify development store's domain/token in `.env.local`, `/shop` lists that store's products and `/products/<handle>` renders (manual; record the result in the Task 8 checklist). Without a store, verify the missing-config error is thrown.
- [ ] **Step 8: Commit** `feat(examples): select commerce provider by env and load catalog through it`

---

### Task 7: Next example — Shopify checkout handoff and capability-gated UI

**Files:**
- Create: `examples/next/app/components/ShopifyCheckoutView.tsx`
- Modify: `examples/next/app/checkout/page.tsx`, `examples/next/app/components/AccountShell.tsx:10` (nav), `examples/next/app/account/orders/page.tsx`, `examples/next/app/account/orders/[id]/page.tsx`, `examples/next/app/contact/page.tsx:51,106`, `examples/next/app/components/CheckoutView.tsx:150,463` (demo copy stays REST-only; no change if already REST-only)

**Interfaces:**
- Consumes: `commerce`, `isShopify`, `supports` from Task 6/1; `useCart` from `@freshcery/react`; `showToast`.
- Produces: `ShopifyCheckoutView` (client). `/checkout` renders it when `supports(commerce, "hostedCheckout")` and `CheckoutView` otherwise.

Behaviour of `ShopifyCheckoutView`: shows the cart lines and subtotal and a "Continue to secure checkout" button. On click it calls `commerce.createCheckout(lines)`. If `removedProductIds` is non-empty, it removes those lines from the cart, shows a notice listing them, stores the session and **does not redirect** (button becomes "Continue" and redirects to the stored `url` without a new request). If `subtotalCents` differs from the local cart subtotal, it shows a notice with the Shopify total and also waits for a second click. Otherwise it `window.location.assign(url)`. Errors from `CommerceError` show as an inline alert and a toast. The existing address/payment form components are left untouched.

- [ ] **Step 1: Implement `ShopifyCheckoutView`** per the behaviour above, reusing existing `checkout-*`/`cart-*` classes from `globals.css` and the `Button` from `@freshcery/react`.
- [ ] **Step 2: Gate `/checkout/page.tsx`** on `supports(commerce, "hostedCheckout")`.
- [ ] **Step 3: Gate order UI** with `supports(commerce, "orders")`: hide the "Orders & tracking" item in `AccountShell`, call `notFound()` in the two `account/orders` pages, and hide the two "Track an existing order" links on the contact page. Account profile/settings pages remain.
- [ ] **Step 4: Verify** `pnpm typecheck && pnpm --filter @freshcery/next build` — Expected: success in both modes (build once with `NEXT_PUBLIC_COMMERCE_PROVIDER=shopify` and placeholder domain/token only if the build does not fetch at build time; otherwise run the Shopify-mode check via `pnpm dev:next`).
- [ ] **Step 5: Manual Shopify check** (dev store): add two items, open `/checkout`, click continue, land on the Shopify-hosted checkout with both lines; add an item, delete its variant/unpublish it in Shopify, retry and see the removal notice and no redirect. Record results in the Task 8 checklist.
- [ ] **Step 6: Commit** `feat(examples): Shopify hosted-checkout handoff and capability-gated order UI`

---

### Task 8: Docs, release wiring and roadmap

**Files:**
- Create: `docs/shopify.md`; fill `packages/shopify/README.md`
- Modify: `README.md` (roadmap near line 597 and packages table), `docs/architecture.md` (Commerce adapter section), `CHANGELOG.md`, `docs/publishing.md:116,124,138,170,261`, `.github/workflows/release.yml:54,63`, `scripts/setup-npm-trust.mjs:31`, `scripts/first-publish.mjs:34`, `packages/core/README.md` (adapter snippet if it shows the interface)

- [ ] **Step 1: Write `docs/shopify.md`:** creating a Storefront token (headless/custom app) and required scopes (`unauthenticated_read_product_listings`, `unauthenticated_read_product_inventory` only if `readInventory`, `unauthenticated_write_checkouts` for `cartCreate`), exposing metafield definitions to the Storefront API, full options reference (`domain`, `storefrontToken`, `apiVersion`, `country`, `language`, `mapping`, `readInventory`, `maxStock`, `maxProducts`), mapping examples (category table, unit/rating metafields), the env vars from Task 6, and a **Limitations** section (no orders/tracking/accounts, first variant only, no search, 500-product cap, closed category union, delivery window is informational only, cart currency comes from `NEXT_PUBLIC_STORE_CURRENCY`). Include the manual dev-store checklist and results from Tasks 6-7. Reuse the same content (shortened) for `packages/shopify/README.md`.
- [ ] **Step 2: Update `docs/architecture.md`** Commerce adapter section with the new interface, `supports()`, and a pointer to `docs/shopify.md`; replace the sentence about Shopify being a future version.
- [ ] **Step 3: Update `README.md`:** tick "Shopify Storefront API adapter" under Next → Shipped list entry ("Shopify Storefront API adapter — catalog, cart and hosted-checkout handoff"), add "Shopify orders and tracking via the Customer Account API" to Next, and add `@freshcery/shopify` to the packages table.
- [ ] **Step 4: Add `CHANGELOG.md`** `[Unreleased]` entry: added `@freshcery/shopify`; core gains `CheckoutSession`, `supports`, capability flags (additive); product cards hide the rating when there are no reviews.
- [ ] **Step 5: Release wiring:** add `shopify` after `core` in every package list (`release.yml` ×2 loops, both scripts, `docs/publishing.md`). Dependency order is `tokens core react vue astro shopify` or `tokens core shopify react …`; either is valid since shopify depends only on core.
- [ ] **Step 6: Full verification:** `pnpm install --frozen-lockfile && pnpm build && pnpm typecheck && pnpm test` — Expected: all PASS; `pnpm --filter @freshcery/shopify pack --pack-destination <scratch dir>` produces a tarball containing only `dist`, `package.json`, `README.md`, `LICENSE`.
- [ ] **Step 7: Commit** `docs: document the Shopify adapter and wire it into release`

**Maintainer step (not automatable, do not run in this plan):** `@freshcery/shopify` is a new npm name, so before the first staged release the maintainer must run `pnpm trust:github` / `pnpm publish:first` from an interactive terminal with npm 2FA, then bump the version through the usual release commit.

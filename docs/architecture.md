# Architecture

Freshcery UI is a small monorepo: one design-token package, one framework-agnostic
core, three thin adapters, and four runnable storefront examples.

```
tokens ──► core ──┬──► react ──► examples/next      (Next.js 16 · React 19)
                  ├──► vue   ──► examples/vue       (Vue 3.5 · Vite 8)
                  ├──► astro ──► examples/astro     (Astro 7 · Tailwind v4)
                  └────────────► examples/vanilla   (HTML + TypeScript)
```

## Package map

| Package | Responsibility | Runtime deps |
| --- | --- | --- |
| `@freshcery/tokens` | `tokens.json` → CSS variables, Tailwind v4 theme, TS helpers | none |
| `@freshcery/core` | Product schema, catalog, money, cart store, generic REST commerce adapter, Web Components, SSR markup, icons, theme | none |
| `@freshcery/react` | `CartProvider`, `useCart`, `ProductCard`, `CartBadge`, `CartDrawer`, `QuantityStepper`, `ThemeToggle` | `@freshcery/core`, React peer |
| `@freshcery/vue` | `FreshceryPlugin`, `useCart`, the same component set | `@freshcery/core`, Vue peer |
| `@freshcery/astro` | `.astro` wrappers that server-render fallback markup and load the core script | `@freshcery/core`, Astro peer |

## Why Web Components + light DOM?

The kit needs to work in plain HTML, React, Vue and Astro without maintaining
four copies of the same card. Web Components are the only browser-native
component model that all four can consume.

Decisions:

- **Light DOM, not Shadow DOM.** Styles come from `@freshcery/core/styles.css`
  and CSS custom properties. Consumers can override anything with normal CSS;
  there is no `::part` wall or style encapsulation fight.
- **SSR fallback markup.** `productCardFallback()` and friends render plain HTML
  on the server. The React/Vue/Astro adapters use it. When the element upgrades,
  it replaces the fallback in place. Content is present before JS.
- **No auto-registration on import.** `defineFreshcery()` is explicit, so
  importing the package during SSR never touches `customElements`. Element
  classes extend an SSR-safe `HTMLElementBase` so the module is importable in
  Node.
- **Events, not callbacks.** `fc:add-to-cart`, `fc:cart-open`, `fc:change` and
  `fc:theme-change` bubble and are framework-agnostic. Adapters add typed
  listeners.

## Data flow

```
catalog (Product[]) ──► <fc-product-card product-data="…">
                              │
                        click Add
                              ▼
                    createCart() store
                     │              │
              localStorage      subscribers
                     │              │
              other tabs     <fc-cart-badge>, <fc-cart-drawer>,
                             React useCart(), Vue useCart()
```

The default store is a module singleton. `setDefaultCart()` lets an app inject a
custom currency, storage key or storage implementation. Multiple instances of
`createCart()` are fully isolated (useful for tests and multi-tenant demos).

## Cart store

`packages/core/src/cart.ts`

- Prices are **integer minor units** (`650` = `$6.50`), formatted with
  `Intl.NumberFormat` in `formatMoney()`. This avoids floating-point drift.
- State is derived: `count`, `subtotalCents`, `amountToFreeShippingCents`,
  `updatedAt`.
- Quantities are clamped to `maxQuantity` and `product.stock`; adding a sold-out
  product is ignored.
- Persistence uses `localStorage` when available, keyed by `storageKey`, with a
  versioned payload. Corrupt data is ignored.
- A `storage` listener keeps tabs in sync.
- Every mutation persists, emits to subscribers and dispatches
  `fc:cart-change` on `document`.
- Pass `storage: null` for SSR/tests and `createMemoryStorage()` for isolated
  tests.

## Commerce adapter

`packages/core/src/commerce.ts` defines the boundary between the UI and a
commerce backend:

```ts
// Widest shape: only listProducts is required.
interface CommerceAdapterBase {
  readonly capabilities?: { orders: boolean; hostedCheckout: boolean };
  listProducts(): Promise<Product[]>;
  getProduct?(slug: string): Promise<Product | null>;
  createCheckout?(lines: CheckoutLine[], options?: CheckoutOptions): Promise<CheckoutSession>;
  createOrder?(input: CreateOrderInput): Promise<Order>;
  getOrder?(id: string): Promise<Order | null>;
  listOrders?(): Promise<Order[]>;
}

// Backends that own orders. Unchanged from before except for the optional extras.
interface CommerceAdapter extends CommerceAdapterBase {
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrders(): Promise<Order[]>;
}
```

A backend with its own order API (the REST adapter) implements `CommerceAdapter`; a hosted-checkout platform (Shopify)
implements `createCheckout`, which returns a URL to redirect to, and leaves the
order methods out, typing itself as `CommerceAdapterBase`.
`supports(adapter, "orders" | "hostedCheckout")` narrows a `CommerceAdapterBase`, and the Next example hides order and tracking UI when orders are not
supported.

`createRestCommerceAdapter({ baseUrl, getToken, headers, fetchImpl })` implements
the contract against four conventional endpoints:

| Method | Path | Response |
| --- | --- | --- |
| `GET` | `/products` | `Product[]` or `{ products }` |
| `GET` | `/orders` | `Order[]` or `{ orders }` |
| `GET` | `/orders/:id` | `Order` (404 → `null`) |
| `POST` | `/orders` | `Order` |

The client sends product ids and quantities only; the backend is responsible for
pricing, stock and totals. Failures are normalized to `CommerceError` with a
status and payload. `Order` includes items, totals, delivery window, customer,
address, timeline events and an optional `tracking` object with progress and
stops.

The Next example has a demo backend at `app/api/products` and `app/api/orders`.
It stores orders in memory (a global map) and is wired through
`examples/next/lib/commerce.ts`. Set `NEXT_PUBLIC_COMMERCE_API_URL` to point at a
real service without touching the UI. `@freshcery/shopify`
(see [shopify.md](shopify.md)) implements the same interface over the Shopify
Storefront API; select it with `NEXT_PUBLIC_COMMERCE_PROVIDER=shopify`. A Medusa
adapter can follow the same pattern.

## Account and orders (Next demo)

The complete account experience is intentionally a **demo layer**, not fake
production auth:

- `examples/next/lib/account.ts` is a localStorage store for profiles, session,
  preferences and orders. It seeds `demo@freshcery.example` with three orders so
  the dashboard and tracking pages are populated.
- `AccountProvider` exposes `status`, `user`, `orders`, `login`, `register`,
  `logout`, `updateProfile`, `recordOrder` and `resetDemoData`.
- Passwords are **never stored or checked**. The login form says so. Real auth
  must be wired to your provider.
- Checkout posts to the local REST stub and, when signed in, records the returned
  `Order` in the account store. The new order appears immediately in
  `/account/orders` and its tracking page.
- `app/account/orders/[id]` reads from the local account store. The demo API's
  in-memory order map is not durable across server restarts; the account copy is
  the durable browser-side record for this template.

## Tokens

`packages/tokens/tokens.json` is the single source of truth:

```
color.forest.600            → --fc-forest-600
space.6                     → --fc-space-6
semantic.light.brand        → --fc-brand (in :root)
semantic.dark.brand         → --fc-brand (in [data-theme="dark"] and media query)
font.display                → --fc-font-display
```

`build.mjs` resolves `{alias}` references, flattens the tree and writes:

- `dist/tokens.css` — light + dark CSS variables, reduced-motion overrides.
- `dist/tailwind.css` — Tailwind v4 `@theme` bridge, including semantic colors
  that resolve to the same CSS variables.
- `dist/index.js` + `.d.ts` — `tokens`, `token(path)`, `cssVar(path)`.

The dark theme is applied by `[data-theme="dark"]`; when no explicit theme is
set, `prefers-color-scheme` is used. `themeInitScript` is an inline head script
that applies the saved preference before first paint.

## Framework adapters

### React / Next.js

- The package is a client boundary (`"use client"`), but components still render
  on the server because Next server-renders client components.
- `useCart` uses `useSyncExternalStore` with a frozen empty server snapshot, so
  hydration always matches the server HTML, then the client store hydrates from
  localStorage.
- `CartProvider` also points the shared Web Component store at an injected cart
  on the client, so `useCart` and `<fc-*>` never disagree.
- `ProductCard` renders the shared fallback string on the server, then sets the
  `product` property in an effect and attaches the `fc:add-to-cart` listener.
- `QuantityStepper` is intentionally client-only (no SSR fallback) to avoid React
  re-rendering the control's internal DOM on every controlled value change.
- `CartDrawer` is mounted once in the root layout and is driven by the shared
  store.

### Vue

- `FreshceryPlugin` provides an optional cart and registers global components.
- `useCart` subscribes to the store in `onMounted` and unsubscribes in
  `onUnmounted`; `state` is a shallow ref.
- Components are render-function components (`h`) so the package needs no SFC
  build step. Props map to element attributes; emits map to `fc:` events.
- `FcQuantityStepper` supports `v-model` via `update:modelValue`.

### Astro

- `.astro` wrappers output the custom element plus server-rendered fallback
  markup. The client script calls `defineFreshcery()`.
- Astro is the only example that uses Tailwind v4. It imports
  `@freshcery/tokens/tailwind.css` and the plain `tokens.css`; the semantic
  colors resolve to the same variables in both systems.
- Product/cart pages use small page-level TypeScript scripts rather than a
  framework island. This keeps the Astro demo JS-light and proves the core works
  without React or Vue.
- The Astro site mirrors the marketing surface: journal list/detail, privacy and
  terms. The account/checkout experience lives in the Next reference app.

## Accessibility

- Product cards are semantic `article` elements with a heading, link and button.
- The cart drawer is a `role="dialog"` with `aria-modal`, focus trap, Escape to
  close, focus restoration and body scroll lock.
- Quantity controls are grouped with labels; the stepper input is labelled.
- Live regions announce cart additions and the drawer count.
- All interactive elements have visible focus styles.
- `prefers-reduced-motion` disables transitions and marquee animation.
- Images have alt text or are decorative (`alt=""` with `aria-hidden` on the
  wrapping link).
- The skip link is the first focusable element in every example.

## Build and tooling

- Node **24** (`.nvmrc`), pnpm **12**.
- TypeScript **7** for packages and the Next example.
- TypeScript **6.0.3** in the Astro and Vue examples: Astro's `astro check`
  currently rejects TS 7, and `vue-tsc` is validated against TS 6.
- `tsc` emits the packages; no bundler is needed for the core. Vite 8 builds
  Vue/vanilla; Next 16 (Turbopack) builds the flagship; Astro 7 builds the
  marketing site.
- `scripts/sync-assets.mjs` copies the shared brand/product/editorial images into
  each example's `public/` directory. The copies are gitignored; the source
  images live in `assets/`.

## Tests

`packages/core/test`

- `cart.test.ts` — 16 tests: add/merge, clamping, removal, persistence,
  rehydration, corrupted storage, free-shipping progress, subscribers, defaults.
- `catalog.test.ts` — data integrity, category filters, related products, search.
- `markup.test.ts` — escaping, sale/sold-out states, drawer totals, SSR fallback.
- `elements.test.ts` — happy-dom tests for registration, product hydration,
  add-to-cart events, stepper clamping, badge updates, drawer open/close and
  theme toggling.
- `commerce.test.ts` — REST URL construction, envelope unwrapping, auth headers,
  error normalization, 404 handling and network failures.
- `pagination.test.ts` — page slicing, clamping, ranges, empty lists and oversized
  page sizes.

Run with `pnpm test` (Vitest 5, 49 tests). The commerce suite verifies URL
construction, envelopes, auth headers, error normalization and the 404 →
`null` contract.

## Pages and data

The Next reference app adds:

- `app/blog` + `app/blog/[slug]` — journal content in `lib/blog.ts`, JSON-LD,
  metadata, share controls and related posts.
- `app/privacy`, `app/terms` — structured legal copy in `lib/legal.ts`.
- `app/contact` — contact details and a demo form.
- `app/login`, `app/register` — auth UI against the demo account store.
- `app/account` — dashboard, orders/tracking, settings.
- `app/api/*` — the demo REST commerce stub.

The Astro app mirrors the journal and legal pages in `src/pages/blog`,
`src/pages/privacy.astro` and `src/pages/terms.astro`.

## Publishing

The packages set `publishConfig.access: public`. `.github/workflows/release.yml`
**stages** all five packages on a `v*` tag with **npm trusted publishing (OIDC)**
and provenance — no long-lived `NPM_TOKEN`. It uses `npm stage publish`; the
trusted publisher is configured with the **`npm stage publish`** permission, and
a maintainer approves the staged version with 2FA before it becomes installable.
Trusted publishing attaches to existing packages, so `2.0.0` was published once
manually; `2.0.1` was the first staged OIDC release and is live. See
[docs/publishing.md](publishing.md) for the one-time sequence, permissions and
approval commands.

## Trade-offs and known limits

- **No production backend.** The default checkout uses a local REST stub and an
  in-memory order map. The `CommerceAdapter` is the seam for Shopify/Medusa/your
  API; payments and durable order storage are not included.
- **No SSR of interactive drawer contents.** The drawer is client-only; the
  product content is server-rendered.
- **Light DOM means class-name collisions are possible.** All core classes are
  prefixed `.fc-` and host elements are `fc-*`.
- **Astro check vs. TS 7.** The version split is documented and isolated.
- **Stock is static catalog data.** A real store should fetch stock and prices
  and call `cart.add` with the latest product snapshot.
- **Local-first cart is per browser.** For logged-in carts, swap the storage
  adapter for a server sync layer.
- **Demo auth is not auth.** It is a localStorage persona for completing the
  pages. Do not collect real passwords with it.

## Extension points

- Add a component: create `packages/core/src/elements/fc-*.ts`, reuse
  `markup.ts`, register it in `define.ts`, add tests, add CSS.
- Add a framework: author a thin adapter around the same custom elements and
  `useCart` equivalent; no UI rewrite.
- Add a backend: implement a `CartStore` compatible adapter or call your API
  from the checkout handler; the UI does not care.
- Add a theme: edit `tokens.json` (or override CSS variables at runtime) and
  rebuild `@freshcery/tokens`.

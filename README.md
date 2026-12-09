<div align="center">
  <img src="assets/brand/logo.svg" width="240" alt="Freshcery" />
  <h1>Freshcery UI</h1>
  <p><strong>One storefront. Every framework. Zero lock-in.</strong></p>
  <p>A framework-agnostic commerce UI kit for organic &amp; farm-direct brands.<br />
  Design tokens, accessible Web Components and a local-first cart that run in plain HTML,
  React/Next.js, Vue and Astro.</p>

  [![CI](https://github.com/teguhrianto/Groceries-Organic-Store/actions/workflows/ci.yml/badge.svg)](https://github.com/teguhrianto/Groceries-Organic-Store/actions/workflows/ci.yml)
  [![npm @freshcery/core](https://img.shields.io/npm/v/@freshcery/core?label=npm&color=1f5c3f)](https://www.npmjs.com/package/@freshcery/core)
  [![Landing](https://img.shields.io/badge/landing-live-1f5c3f.svg)](https://freshcery.teguhrianto.com/)
  [![MIT License](https://img.shields.io/badge/license-MIT-1f5c3f.svg)](LICENSE)
  [![Zero runtime deps](https://img.shields.io/badge/runtime%20deps-0-1f5c3f.svg)](#what-is-inside)
  [![Node 24](https://img.shields.io/badge/node-%E2%89%A524-1f5c3f.svg)](.nvmrc)

  <p>
    <a href="https://freshcery.teguhrianto.com/"><strong>Live landing</strong></a>
    &nbsp;·&nbsp;
    <a href="https://freshcery-demo.teguhrianto.com/"><strong>Live demo</strong></a>
    &nbsp;·&nbsp;
    <a href="https://freshcery.teguhrianto.com/docs/"><strong>Docs</strong></a>
    <br />
    <sub>Landing source in <code>landing/</code> · docs at <code>landing/docs/</code> · demo is the complete Next.js storefront</sub>
  </p>
</div>

![Freshcery storefront](docs/images/storefront.jpg)

---

## Why another grocery template?

Most storefronts don’t get rebuilt because the brand changed. They get rebuilt
because the design, the cart and the component logic are welded to one frontend
stack. The nav is copied across three layouts, the cart lives inside a framework’s
state model, and moving to Next.js, Astro or Vue turns into a migration project
instead of a change of renderer.

Freshcery UI separates the storefront from the runtime:

- **One UI implementation, five runtimes.** The same `<fc-product-card>`,
  quantity stepper, cart badge and drawer work in vanilla HTML, React/Next.js,
  Vue and Astro. No component rewrite per framework.
- **Zero runtime dependencies.** The core is vanilla TypeScript and browser
  APIs. The vanilla demo ships **~12 KB gzip of JS** and **~7 KB gzip of CSS**.
- **A real design system.** One `tokens.json` generates CSS variables, a Tailwind
  v4 theme and TypeScript helpers. Light and dark mode included.
- **Feedback built in.** Toast notifications, shimmer loading states and small
  add-to-cart, badge and drawer motions — all reduced-motion aware.
- **A headless, local-first cart.** Typed store with persistence, stock clamping,
  free-delivery progress and cross-tab sync. Swap in Shopify, Medusa or your own
  API when you are ready.
- **SSR-friendly by design.** Server-rendered fallback markup upgrades in place,
  so content is present before JavaScript and there is no flash of empty cards.
- **Accessible defaults.** Focus trap and restore, Escape handling, ARIA live
  regions, visible focus states and reduced-motion support.
- **A demo that looks like a brand, not a placeholder.** 18 real products, six
  growers, editorial copy and a full browse → basket → checkout flow.

![The same storefront in Next.js, Astro, Vue and plain HTML](docs/images/frameworks.jpg)

---

## Quick start

**Requirements:** Node **24+**, pnpm **10+** (pnpm 12 is used here).

```bash
git clone https://github.com/teguhrianto/Groceries-Organic-Store.git
cd Groceries-Organic-Store

corepack enable
pnpm install
pnpm build:packages

pnpm dev:next      # http://localhost:3000  (flagship)
pnpm dev:astro     # http://localhost:4321  (Tailwind v4)
pnpm dev:vue       # http://localhost:5173
pnpm dev:vanilla   # http://localhost:5174
```

`pnpm dev` is an alias for `pnpm dev:next`.

Each `dev:*` script syncs the shared images, builds the packages and starts the
framework dev server. The build order is handled by the pnpm workspace graph.

---

## Install from npm

The packages are live at **2.0.1**:

```bash
# Tokens + the framework-agnostic core
pnpm add @freshcery/tokens @freshcery/core

# Pick your framework adapter
pnpm add @freshcery/react   # React / Next.js
pnpm add @freshcery/vue     # Vue 3
pnpm add @freshcery/astro   # Astro
```

- [`@freshcery/tokens`](https://www.npmjs.com/package/@freshcery/tokens) — token JSON → CSS variables, Tailwind v4 theme, TS helpers
- [`@freshcery/core`](https://www.npmjs.com/package/@freshcery/core) — catalog, cart, REST commerce adapter, Web Components, SSR markup
- [`@freshcery/react`](https://www.npmjs.com/package/@freshcery/react) — React provider, hooks and components
- [`@freshcery/vue`](https://www.npmjs.com/package/@freshcery/vue) — Vue plugin, composable and components
- [`@freshcery/astro`](https://www.npmjs.com/package/@freshcery/astro) — Astro wrappers with SSR fallbacks

All five are public under the [`@freshcery` npm org](https://www.npmjs.com/org/freshcery).

Production builds:

```bash
pnpm build         # syncs assets, builds packages, then every example
pnpm test          # 49 core unit tests (Vitest + happy-dom)
pnpm typecheck     # all packages and examples
```

---

## What is inside

| Package | What it gives you | Runtime deps |
| --- | --- | --- |
| [`@freshcery/tokens`](packages/tokens) | Token JSON → CSS variables, Tailwind v4 theme, TS helpers | 0 |
| [`@freshcery/core`](packages/core) | Product schema, catalog, money helpers, cart store, generic REST commerce adapter, 5 Web Components, SSR markup, icons, theme | 0 |
| [`@freshcery/react`](packages/react) | `CartProvider`, `useCart`, `ProductCard`, `CartBadge`, `CartDrawer`, `QuantityStepper`, `ThemeToggle`, `Button`, `Field`, `Input`, `Select`, `Textarea` | React peer |
| [`@freshcery/vue`](packages/vue) | `FreshceryPlugin`, `useCart`, the same component set | Vue peer |
| [`@freshcery/astro`](packages/astro) | `.astro` wrappers with SSR fallback + client script | Astro peer |
| [`@freshcery/shopify`](packages/shopify) | Shopify Storefront API `CommerceAdapter`: catalog, hosted-checkout handoff, configurable product mapping (not yet published to npm) | 0 (`@freshcery/core`) |

The examples are intentionally different so you can see the same kit in
different hosting models:

| Example | Stack | What it demonstrates |
| --- | --- | --- |
| [`examples/next`](examples/next) | Next.js 16, React 19, App Router | **Complete reference**: storefront, account, orders + tracking, journal, legal, REST checkout — [live demo](https://freshcery-demo.teguhrianto.com/) |
| [`examples/astro`](examples/astro) | Astro 7, Tailwind v4 | Static marketing site + shop, zero-framework islands |
| [`examples/vue`](examples/vue) | Vue 3.5, Vite 8 | `useCart`, `v-model` stepper, SPA flow |
| [`examples/vanilla`](examples/vanilla) | HTML + TypeScript, Vite 8 | No framework at all; native `<dialog>` checkout |

> **Publishing note:** `@freshcery/*@2.0.2` is live on npm; `2.0.3` is staged. The trusted publisher
> is attached with **`npm stage publish`** permission, so CI stages future
> releases and a maintainer approves them with 2FA. There is no `NPM_TOKEN`.
> See [docs/publishing.md](docs/publishing.md).

![Account, tracking, journal and legal pages](docs/images/complete-pages.jpg)

### Complete storefront pages (Next.js reference)

The Next.js example is the full reference site. The Astro example mirrors the
journal, legal and marketing pages; Vue and vanilla focus on the catalogue and
cart integration.

| Route | Page |
| --- | --- |
| `/` | Storefront home |
| `/shop` | Search, category filter and sort |
| `/products/[slug]` | Product detail + quantity stepper |
| `/cart` | Basket |
| `/checkout` | Checkout through the generic REST adapter |
| `/blog`, `/blog/[slug]` | Journal list and article |
| `/login`, `/register` | Demo sign-in / registration |
| `/account` | Dashboard: next delivery, orders, details |
| `/account/orders` | Transactions list with filters |
| `/account/orders/[id]` | Order detail + live delivery tracking |
| `/account/settings` | Profile, address, preferences, theme, reset |
| `/about`, `/faq`, `/contact` | Brand, support and contact |
| `/privacy`, `/terms` | Example legal pages |

**Demo account:** `demo@freshcery.example` / `harvest` (or any password). Auth is
mocked in localStorage for the template; do not use a real password. See
[docs/architecture.md](docs/architecture.md) for the demo/real boundary.

---

## Framework integration

### Plain HTML / TypeScript

```html
<link rel="stylesheet" href="/node_modules/@freshcery/tokens/dist/tokens.css" />
<link rel="stylesheet" href="/node_modules/@freshcery/core/dist/styles.css" />

<fc-product-card id="tomato"></fc-product-card>
<fc-cart-badge label="Basket"></fc-cart-badge>
<fc-cart-drawer checkout-url="/checkout" shop-url="/shop"></fc-cart-drawer>

<script type="module">
  import { defineFreshcery, products } from "@freshcery/core";
  defineFreshcery();
  document.querySelector("#tomato").product = products[0];
</script>
```

`defineFreshcery()` is a no-op during SSR, so you can import the module in Node
without a DOM.

### React / Next.js

```tsx
import { CartProvider, CartBadge, ProductCard, CartDrawer } from "@freshcery/react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <header>
        <CartBadge label="Basket" />
      </header>
      {children}
      <CartDrawer checkoutUrl="/checkout" shopUrl="/shop" />
    </CartProvider>
  );
}
```

```tsx
<ProductCard product={product} />
```

The package is a client boundary. `ProductCard` server-renders the shared
fallback HTML, then hydrates in place. `onAdd` callbacks are only available from
client components; server components can render cards without a callback.

### Vue 3

```ts
import { createApp } from "vue";
import { FreshceryPlugin } from "@freshcery/vue";
import App from "./App.vue";

createApp(App).use(FreshceryPlugin).mount("#app");
```

```vue
<script setup lang="ts">
import { FcProductCard, useCart } from "@freshcery/vue";
const { state, add } = useCart();
</script>

<template>
  <FcProductCard :product="product" />
  <p>{{ state.count }} items</p>
</template>
```

### Astro

```astro
---
import ProductCard from "@freshcery/astro/ProductCard.astro";
const { product } = Astro.props;
---

<ProductCard product={product} />

<script>
  import { defineFreshcery } from "@freshcery/core";
  defineFreshcery();
</script>
```

The Astro wrappers output server-rendered fallback markup, so the product grid is
useful before JavaScript loads.

---

## Theming

### One source of truth

Edit [`packages/tokens/tokens.json`](packages/tokens/tokens.json), then rebuild:

```bash
pnpm --filter @freshcery/tokens build
```

That generates:

- `dist/tokens.css` — `--fc-*` variables for light and dark themes.
- `dist/tailwind.css` — Tailwind v4 `@theme` bridge.
- `dist/index.js` / `.d.ts` — `tokens`, `token("color.forest.600")`, `cssVar()`.

### Runtime override

No rebuild needed for a quick rebrand:

```css
:root {
  --fc-brand: #0e5a6b;
  --fc-brand-hover: #0a4654;
  --fc-accent: #f2a900;
  --fc-bg: #f7f4ec;
  --fc-font-display: "Fraunces", Georgia, serif;
}
```

### Tailwind v4

```css
@import "tailwindcss";
@import "@freshcery/tokens/tokens.css";
@import "@freshcery/tokens/tailwind.css";
```

Use `bg-page`, `bg-panel`, `text-ink`, `text-muted`, `border-line`, `bg-brand`,
`text-accent`, plus the full `forest`, `citrus`, `clay`, `sand` and `neutral`
palettes. Semantic utilities resolve to CSS variables, so they follow dark mode.

### Dark mode

The tokens ship with a dark palette. Set `data-theme="dark"` on `<html>`:

```ts
import { applyTheme, themeInitScript, initTheme } from "@freshcery/core";

initTheme();          // apply the saved preference
applyTheme("dark");   // set + persist
```

Use `themeInitScript` in `<head>` to avoid a flash of the wrong theme. The
`<fc-theme-toggle>` element and the React/Vue/Astro `ThemeToggle` components do
this for you.

---

## The cart

```ts
import { createCart } from "@freshcery/core";

const cart = createCart({
  currency: "USD",
  locale: "en-US",
  storageKey: "my-store.cart.v1",
  freeShippingThresholdCents: 6000,
});

const unsubscribe = cart.subscribe((state) => {
  console.log(state.count, state.subtotalCents, state.lines);
});

cart.add(product, 2);
cart.setQuantity(product.id, 1);
cart.increment(product.id, 1);
cart.remove(product.id);
cart.clear();
```

State includes `lines`, `count`, `subtotalCents`, `currency`, `locale`,
`freeShippingThresholdCents`, `amountToFreeShippingCents` and `updatedAt`.
Prices are **minor units** (`650` = `$6.50`) to avoid floating-point drift.

Use `createMemoryStorage()` or `storage: null` in tests/SSR. The default store is
shared by the Web Components; `setDefaultCart()` lets an app inject its own.

---

## Commerce adapter (generic REST)

The core ships a dependency-free REST adapter, so the UI is not tied to a
specific commerce platform:

```ts
import { createRestCommerceAdapter } from "@freshcery/core";

const commerce = createRestCommerceAdapter({
  baseUrl: "https://api.your-store.com",
  getToken: () => localStorage.getItem("session"),
});

const products = await commerce.listProducts();
const order = await commerce.createOrder({
  items: [{ productId: "p-heirloom-tomatoes", quantity: 2 }],
  customer: { name: "Maya Chen", email: "maya@example.com" },
  shippingAddress: { line1: "14 Orchard Lane", city: "Bristol", postcode: "BS1 4QA" },
  deliveryWindowId: "morning",
});
```

Expected endpoints:

| Method | Path | Response |
| --- | --- | --- |
| `GET` | `/products` | `Product[]` or `{ products }` |
| `GET` | `/orders` | `Order[]` or `{ orders }` |
| `GET` | `/orders/:id` | `Order` (404 → `null`) |
| `POST` | `/orders` | `Order` |

The adapter never trusts client prices: it sends product ids and quantities and
lets the backend calculate totals. Errors are thrown as `CommerceError` with a
status and payload.

The Next example includes a demo REST stub at `/api/products` and `/api/orders`
(in-memory, for the demo), wired through `examples/next/lib/commerce.ts`. Set
`NEXT_PUBLIC_COMMERCE_API_URL` to point at a real backend without changing the UI.
A Shopify or Medusa adapter can implement the same `CommerceAdapter` contract
later.

---

## Components

| Element | What it does |
| --- | --- |
| `<fc-product-card>` | Product image, badges, farmer, rating, price, add-to-cart; emits `fc:add-to-cart` |
| `<fc-quantity-stepper>` | Accessible − / + control; emits `fc:change` with `{ value }` |
| `<fc-cart-badge>` | Live count; dispatches `fc:cart-open` |
| `<fc-cart-drawer>` | Accessible dialog with lines, totals, free-delivery progress, focus trap |
| `<fc-theme-toggle>` | Light/dark switch with persisted preference |

All elements are **light DOM** so normal CSS and CSS variables work. Every
component has a shared SSR fallback (`productCardFallback`,
`quantityStepperFallback`, `cartBadgeFallback`, `cartDrawerMarkup`,
`themeToggleFallback`) used by the adapters.

---

## Accessibility & performance

- Dialog: `aria-modal`, labelled title, Escape to close, Tab trap, focus restore
  and body scroll lock.
- Controls: labelled buttons, grouped steppers, visible `:focus-visible` rings.
- Live regions announce add-to-cart and quantity changes.
- Images: descriptive alt text or decorative `alt=""` with `aria-hidden` links.
- Motion: `prefers-reduced-motion` disables transitions and the marquee.
- No layout-shift-prone images: product cards reserve a 4:5 media box.
- No icon font, no jQuery, no carousel library, no runtime dependency.
- The vanilla demo is ~12 KB gzip JS and ~7 KB gzip CSS.

---

## Project structure

```
.
├── assets/                  # source brand, product and editorial images
│   ├── brand/               # logo mark, wordmark, favicon source
│   ├── products/            # 18 optimised product photos
│   ├── editorial/           # hero, farm, market, farmer images
│   └── CREDITS.md
├── docs/
│   ├── positioning.md       # strategy, audience, alternatives, launch plan
│   ├── architecture.md      # package graph, tokens, cart, SSR, tests
│   ├── migration-v1-to-v2.md
│   └── images/              # README screenshots
├── packages/
│   ├── tokens/              # tokens.json, build.mjs, dist
│   ├── core/                # catalog, cart, markup, elements, styles
│   ├── react/               # React bindings
│   ├── vue/                 # Vue bindings
│   └── astro/               # Astro components
├── examples/
│   ├── next/                # Next.js 16 complete storefront (live demo)
│   │   ├── vercel.json      # Next deployment (root: examples/next)
│   │   ├── app/account/     # dashboard, orders, tracking, settings
│   │   ├── app/blog/        # journal list + article
│   │   ├── app/api/         # demo REST commerce stub
│   │   └── app/login, ...   # auth, legal, contact
│   ├── astro/               # Astro 7 + Tailwind v4 site (journal, legal)
│   ├── vue/                 # Vue 3 SPA demo
│   └── vanilla/             # plain HTML + TypeScript demo
├── landing/                 # static Freshcery UI landing page
│   ├── index.html
│   ├── styles.css
│   ├── main.js
│   ├── vercel.json          # static landing deployment (root: landing)
│   └── assets/
├── scripts/sync-assets.mjs  # copy shared images into example public dirs
├── docs/deployment.md       # Vercel landing + demo runbook
├── .github/workflows/
│   ├── ci.yml
│   └── release.yml          # tag-driven npm staging (OIDC)
├── pnpm-workspace.yaml
└── package.json
```

The generated `examples/*/public/{brand,products,editorial}` folders are
gitignored; `pnpm sync:assets` copies them from `assets/`.

---

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` / `pnpm dev:next` | Sync assets, build packages, start Next on :3000 |
| `pnpm dev:astro` | Start Astro on :4321 |
| `pnpm dev:vue` | Start Vue on :5173 |
| `pnpm dev:vanilla` | Start vanilla Vite on :5174 |
| `pnpm build` | Build packages + all examples |
| `pnpm build:packages` | Build only `packages/*` |
| `pnpm test` | Run 49 core tests |
| `pnpm typecheck` | Typecheck all packages and examples |
| `pnpm publish:first` | One-time interactive first publish + trusted-publisher setup |
| `pnpm trust:github` | Attach the release workflow as an npm trusted publisher (after first publish) |
| `pnpm sync:assets` | Copy brand/product/editorial images into examples |
| `pnpm preview:*` | Preview a built example |

Previews: `preview:next` (:3000), `preview:astro` (:4321), `preview:vue`
(:4173), `preview:vanilla` (:4174).

---

## Publishing

The packages are configured for public npm publication and the examples are
marked `private`. **`@freshcery/*@2.0.0` and `2.0.1` are live**; future releases
use the staged OIDC flow.

The release workflow (`.github/workflows/release.yml`) uses **npm trusted
publishing over GitHub OIDC** — no `NPM_TOKEN` and no 2FA-bypass token. It runs
`npm stage publish`, not `npm publish`; the trusted publisher should have only
the **`npm stage publish`** permission. A maintainer then approves the staged
version with 2FA.

This matters after npm's July 2026 restriction on bypass-2FA granular tokens and
the January 2027 removal of their direct-publish ability. See the
[GitHub changelog](https://blog.github.com/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens/)
and [docs/publishing.md](docs/publishing.md).

All five packages have a trusted publisher: repository
`teguhrianto/Groceries-Organic-Store`, workflow `release.yml`, permission
**`npm stage publish`**.

For the next release:

1. Bump all five packages (for example to `2.0.4`) and commit.
2. Tag and push:
   ```bash
   git tag v2.0.4
   git push origin v2.0.4
   ```
   Verify the tag points at the bumped commit before pushing. The workflow
   stages all five packages.
3. Approve the staged packages with 2FA at **npmjs.com → Account → Staged
   Packages**, or:
   ```bash
   npx --yes npm@11.19.1 stage list
   npx --yes npm@11.19.1 stage approve <stage-id>
   ```
4. Verify:
   ```bash
   npm view @freshcery/core version   # 2.0.4
   ```

For a fresh fork or a new scope, [docs/publishing.md](docs/publishing.md) covers
creating the org and the one-time `pnpm publish:first` flow.

---

## Migrating from v1

The original Bootstrap 4 template lives on the `master` branch. See
[docs/migration-v1-to-v2.md](docs/migration-v1-to-v2.md) for the page-by-page
mapping, removed dependencies, asset mapping, and the porting checklist.

---

## Status

- **v2.0.3** — fixes writable min/max/step properties on the quantity stepper
  (product page hydration). Staged release.
- **v2.0.2** — toast feedback, loading shimmer, interaction motion, shop
  pagination, shared UI primitives and a 48-test core suite; live on npm.
- **v2.0.1** — first staged OIDC release; all five packages live on npm.
- **v2.0.0** — framework-agnostic core, React/Vue/Astro adapters, four demos,
  tokens, local-first cart, dark mode, a11y, 44 tests.
- **Complete Next.js surface** — account dashboard, transactions, order detail
  with live delivery tracking, settings, login/register, journal, legal, contact
  and a working checkout through the generic REST adapter. [Live demo](https://freshcery-demo.teguhrianto.com/).
- **Publishing** — `@freshcery/*@2.0.1` live on npm; trusted publisher validated;
  future releases stage via OIDC and require maintainer 2FA approval.
- **Deployment** — static landing at
  [freshcery.teguhrianto.com](https://freshcery.teguhrianto.com/) and the Next.js
  demo at [freshcery-demo.teguhrianto.com](https://freshcery-demo.teguhrianto.com/).

---

## Roadmap

Direction, not a delivery promise. Priorities move when a real integration or
use case asks for them.

### Shipped

- [x] Framework-agnostic core with Web Components, SSR markup and a local-first
  cart
- [x] React, Vue and Astro adapters
- [x] Public `@freshcery/*` packages, trusted publishing and provenance
- [x] Complete Next.js reference storefront and live demo
- [x] Generic REST `CommerceAdapter` with typed orders and tracking
- [x] Static landing page with framework examples and package docs
- [x] URL-driven shop pagination backed by a reusable core `paginate()` helper
- [x] Shopify Storefront API adapter (`@freshcery/shopify`) — catalog and
  hosted-checkout handoff; see [docs/shopify.md](docs/shopify.md)

### Next

- [ ] **Shopify orders and tracking** — Customer Account API (OAuth) so the
  Shopify adapter can serve order history and delivery tracking
- [ ] **Medusa adapter** — same contract, region-aware pricing and cart
- [ ] **`create-freshcery` starter** — scaffold Next.js, Astro, Vue or vanilla
  with the right tokens and adapter
- [ ] **Svelte adapter** — parity with the React and Vue bindings
- [ ] **Auth.js + database example** — replace demo localStorage accounts and the
  in-memory order stub with a real reference flow
- [ ] **Browser tests in CI** — Playwright journeys for cart, checkout, account
  and delivery tracking

### Later

- [ ] Stripe payment and webhook example
- [ ] CMS-backed journal and product content
- [ ] Multi-currency and i18n helpers
- [ ] Figma token sync and a starter UI kit
- [ ] Cloudflare Pages and Netlify deployment recipes
- [ ] More themes built from the same token contract

### Out of scope

The kit is a frontend layer, not a hosted commerce backend. It deliberately does
not include authentication, payments, email delivery, order management or
fulfilment. The demo auth, contact form and `/api` routes exist to make the
reference flows complete; replace them with your provider before launch.

### Tooling compatibility

- Node 24, pnpm 12, TypeScript 7 for packages and Next.
- Astro and Vue examples pin TypeScript 6.0.3: `astro check` currently rejects
  TS 7, and `vue-tsc` is validated against TS 6. This is isolated to those
  examples.
- Vite 8 / Rolldown, Next 16 (Turbopack), Astro 7, React 19.3, Vue 3.5.

---

## Credits

- Original Bootstrap 4 template and brand: [Teguh Rianto](https://github.com/teguhrianto), 2018.
- v2 rewrite: Freshcery UI contributors.
- Demo photography: Unsplash. See [assets/CREDITS.md](assets/CREDITS.md).
  Replace the demo images before shipping a commercial store.
- Type: [Fraunces](https://fonts.google.com/specimen/Fraunces) and
  [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts.
- Built on the shoulders of the web platform: Custom Elements, CSS custom
  properties, `Intl.NumberFormat`, native `<dialog>`.

## License

MIT. See [LICENSE](LICENSE). The original author attribution must remain in
derivative works.

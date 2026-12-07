<div align="center">
  <img src="assets/brand/logo.svg" width="240" alt="Freshcery" />
  <h1>Freshcery UI</h1>
  <p><strong>One storefront. Every framework. Zero lock-in.</strong></p>
  <p>A framework-agnostic commerce UI kit for organic &amp; farm-direct brands.<br />
  Design tokens, accessible Web Components and a local-first cart that run in plain HTML,
  React/Next.js, Vue and Astro.</p>

  [![CI](https://github.com/teguhrianto/Groceries-Organic-Store/actions/workflows/ci.yml/badge.svg)](https://github.com/teguhrianto/Groceries-Organic-Store/actions/workflows/ci.yml)
  [![MIT License](https://img.shields.io/badge/license-MIT-1f5c3f.svg)](LICENSE)
  [![Zero runtime deps](https://img.shields.io/badge/runtime%20deps-0-1f5c3f.svg)](#what-is-inside)
  [![Node 24](https://img.shields.io/badge/node-%E2%89%A524-1f5c3f.svg)](.nvmrc)
</div>

![Freshcery storefront](docs/images/storefront.jpg)

---

## Why another grocery template?

Most grocery templates are a pile of Bootstrap pages with duplicated navbars and
a jQuery carousel. The design, the cart and the components are trapped in one
stack. When the team moves to Next.js, Vue or Astro, the storefront gets rebuilt.

Freshcery UI flips that around:

- **One UI implementation, five runtimes.** The same `<fc-product-card>`,
  quantity stepper, cart badge and drawer work in vanilla HTML, React/Next.js,
  Vue and Astro. No component rewrite per framework.
- **Zero runtime dependencies.** The core is vanilla TypeScript and browser
  APIs. The vanilla demo ships **~12 KB gzip of JS** and **~7 KB gzip of CSS**.
- **A real design system.** One `tokens.json` generates CSS variables, a Tailwind
  v4 theme and TypeScript helpers. Light and dark mode included.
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
git clone --branch feat/v2-framework-agnostic https://github.com/teguhrianto/Groceries-Organic-Store.git
cd Groceries-Organic-Store
# On a clone where v2 is already merged, use the default branch instead.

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

Production builds:

```bash
pnpm build         # syncs assets, builds packages, then every example
pnpm test          # 36 core unit tests (Vitest + happy-dom)
pnpm typecheck     # all packages and examples
```

---

## What is inside

| Package | What it gives you | Runtime deps |
| --- | --- | --- |
| [`@freshcery/tokens`](packages/tokens) | Token JSON → CSS variables, Tailwind v4 theme, TS helpers | 0 |
| [`@freshcery/core`](packages/core) | Product schema, catalog, money helpers, cart store, 5 Web Components, SSR markup, icons, theme | 0 |
| [`@freshcery/react`](packages/react) | `CartProvider`, `useCart`, `ProductCard`, `CartBadge`, `CartDrawer`, `QuantityStepper`, `ThemeToggle` | React peer |
| [`@freshcery/vue`](packages/vue) | `FreshceryPlugin`, `useCart`, the same component set | Vue peer |
| [`@freshcery/astro`](packages/astro) | `.astro` wrappers with SSR fallback + client script | Astro peer |

The examples are intentionally different so you can see the same kit in
different hosting models:

| Example | Stack | What it demonstrates |
| --- | --- | --- |
| [`examples/next`](examples/next) | Next.js 16, React 19, App Router | Full storefront, server components, metadata, JSON-LD, checkout |
| [`examples/astro`](examples/astro) | Astro 7, Tailwind v4 | Static marketing site + shop, zero-framework islands |
| [`examples/vue`](examples/vue) | Vue 3.5, Vite 8 | `useCart`, `v-model` stepper, SPA flow |
| [`examples/vanilla`](examples/vanilla) | HTML + TypeScript, Vite 8 | No framework at all; native `<dialog>` checkout |

> **Publishing note:** the packages are publish-ready but not yet on npm. Until
> they are published, consume them from this workspace or via git. See
> [Publishing](#publishing).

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
│   ├── next/                # Next.js 16 flagship storefront
│   ├── astro/               # Astro 7 + Tailwind v4 site
│   ├── vue/                 # Vue 3 SPA demo
│   └── vanilla/             # plain HTML + TypeScript demo
├── scripts/sync-assets.mjs  # copy shared images into example public dirs
├── .github/workflows/ci.yml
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
| `pnpm test` | Run 36 core tests |
| `pnpm typecheck` | Typecheck all packages and examples |
| `pnpm sync:assets` | Copy brand/product/editorial images into examples |
| `pnpm preview:*` | Preview a built example |

Previews: `preview:next` (:3000), `preview:astro` (:4321), `preview:vue`
(:4173), `preview:vanilla` (:4174).

---

## Publishing

The packages are workspace-local and publish-ready; the examples are marked
`private`. Before publishing, decide on the npm scope (the current packages use
`@freshcery`). Then:

```bash
pnpm build:packages
pnpm --filter @freshcery/tokens publish --access public
pnpm --filter @freshcery/core publish --access public
pnpm --filter @freshcery/react publish --access public
pnpm --filter @freshcery/vue publish --access public
pnpm --filter @freshcery/astro publish --access public
```

The workspace `workspace:^` dependency ranges are rewritten by pnpm on publish.

---

## Migrating from v1

The original Bootstrap 4 template lives on the `master` branch. See
[docs/migration-v1-to-v2.md](docs/migration-v1-to-v2.md) for the page-by-page
mapping, removed dependencies, asset mapping, and the porting checklist.

---

## Status & roadmap

- **v2.0.0** — framework-agnostic core, React/Vue/Astro adapters, four demos,
  tokens, local-first cart, dark mode, a11y, tests.
- Next: publish packages, add a Shopify Storefront API cart adapter, add a
  `create-freshcery` starter, and a Svelte adapter.
- Not included by design: auth, order management, payments, CMS, email. The
  demo checkout is intentionally a dead end without a backend.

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

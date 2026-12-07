# Migrating from the v1 Bootstrap template

The original repository was a Bootstrap 4 + jQuery + O2System UI static template
(2018–2020). v2 is a full rewrite: a framework-agnostic UI kit and four runnable
storefront examples. This guide maps the old surface to the new one.

> The original template is still available on the `master` branch and in git
> history. The rewrite lives on `feat/v2-framework-agnostic` until it is merged.

## At a glance

| | v1 | v2 |
| --- | --- | --- |
| Stack | Bootstrap 4, jQuery, O2System UI, Owl Carousel, Cloud Zoom, TouchSpin, Pace | Web Components + TypeScript, tokens, React/Vue/Astro adapters |
| Markup | 14 standalone HTML pages with duplicated nav/footer | Reusable components and layout shells |
| Styling | `theme.css` + Sass partials, hard-coded colors | `tokens.json` → CSS variables + Tailwind v4 theme |
| Cart | Static dropdown/cart page with sample prices | Typed local-first cart store with persistence |
| Icons | Font Awesome 5 | Inline SVG icon set (no icon font) |
| Fonts | Montserrat, Lato, SB Bistro | Fraunces (display), Inter (body) |
| Build | None / SCSS watcher | pnpm workspaces, tsc, Vite 8, Next 16, Astro 7 |
| Runtime deps | jQuery, Popper, Owl, Cloud Zoom, TouchSpin, Pace | Zero runtime dependencies in the core |
| Theme | Pink primary (`#E91E63`) | Forest/cream/clay organic palette + dark mode |
| Accessibility | Bootstrap defaults, no focus trap or live regions | Keyboard-first controls, dialog focus management, reduced motion |

## Page mapping

| v1 page | v2 destination | Notes |
| --- | --- | --- |
| `index.html` | `examples/next/app/page.tsx`, `examples/astro/src/pages/index.astro` | Editorial hero, categories, featured products, farmer story |
| `shop.html` | `examples/next/app/shop/page.tsx`, `examples/astro/src/pages/shop.astro` | Category filters + search + sort |
| `detail-product.html` | `examples/next/app/products/[slug]/page.tsx`, `examples/astro/src/pages/products/[slug].astro` | Real product data, related products, quantity stepper |
| `cart.html` | `examples/next/app/cart/page.tsx`, `examples/astro/src/pages/cart.astro` | Live cart, free-delivery progress |
| `checkout.html` | `examples/next/app/checkout/page.tsx` + vanilla demo dialog | Checkout through the generic REST adapter; the `/api` route is a demo stub |
| `about.html` | `examples/next/app/about/page.tsx`, `examples/astro/src/pages/about.astro` | Story, growers, contact |
| `faq.html` | `examples/next/app/faq/page.tsx`, `examples/astro/src/pages/faq.astro` | Delivery, returns, packaging, accounts |
| `contact.html` | `examples/next/app/contact/page.tsx`, `examples/astro/src/pages/about.astro#contact` | Dedicated contact page in Next; contact section in Astro |
| `login.html`, `register.html` | `examples/next/app/login`, `/register` | Demo auth in localStorage; wire a real provider |
| `setting.html` | `/account/settings` | Profile, address, preferences, theme, reset |
| `transaction.html` | `/account/orders` + `/account/orders/[id]` | Transactions list + order detail with live tracking |
| `privacy.html`, `terms.html` | `/privacy`, `/terms` (Next and Astro) | Example legal copy, clearly marked for review |
| — | `/blog`, `/blog/[slug]` | New journal; no v1 equivalent |

## Asset mapping

The old images were generic stock photos and are no longer used. v2 uses a
curated, optimised set in `assets/products` and `assets/editorial`, synced into
each example's `public/` folder by `scripts/sync-assets.mjs`.

| v1 asset | v2 asset | Used for |
| --- | --- | --- |
| `assets/img/vegetables.jpg` | `assets/editorial/vegetables-abundance.jpg` | Shop banner |
| `assets/img/fruits.jpg` | `assets/editorial/fruit-flatlay.jpg` | Category tile / newsletter |
| `assets/img/bg-header.jpg` | `assets/editorial/market-stall.jpg` | reserved for editorial use |
| `assets/img/logo/logo.png` | `assets/brand/logo.svg` / `logo-mark.svg` | Navigation, footer, favicon |
| `assets/img/avatar.jpg` | `assets/editorial/farmer-portrait.jpg` | Grower story |
| `assets/fonts/*` | Google Fonts (Fraunces + Inter) or self-host | Typography |
| `assets/media/explore.mp4` | Not included | Motion is replaced by the CSS marquee |

See `assets/CREDITS.md` for the image sources and the replacement reminder.

## What was removed

- `*.html` page files, `assets/css`, `assets/js`, `assets/sass`, `assets/fonts`,
  `assets/packages`, `assets/img`, `assets/media`.
- Bootstrap, jQuery, jQuery Migrate, Popper, O2System UI, Owl Carousel, Cloud
  Zoom, Thumbelina, Bootstrap TouchSpin and Pace.
- Duplicated navigation, cart dropdown and footer markup.
- The `theme.css` override layer.

## Porting customizations

### Brand colors and fonts

Edit `packages/tokens/tokens.json`:

```json
{
  "color": { "forest": { "600": "#1f5c3f" } },
  "font": { "display": "\"Fraunces\", Georgia, serif" }
}
```

Then rebuild:

```bash
pnpm --filter @freshcery/tokens build
```

For a quick runtime override without rebuilding, set CSS variables:

```css
:root {
  --fc-brand: #0e5a6b;
  --fc-accent: #f2a900;
  --fc-bg: #f7f4ec;
}
```

### Copy and products

Edit `packages/core/src/catalog.ts`. Product images live in
`assets/products/`; add the file and a new product object, then run
`pnpm sync:assets`.

### Replace the demo checkout

The checkout handlers are intentionally simple:

- Next: `examples/next/app/components/CheckoutView.tsx`
- Astro: `examples/astro/src/pages/cart.astro`
- Vanilla: `examples/vanilla/src/main.ts`
- Vue: `examples/vue/src/App.vue`

Replace the `setConfirmation`/`clear()` block with a call to your order API,
Stripe Payment Element, Shopify checkout, etc. The cart shape is plain data:

```ts
type CartState = {
  lines: { product: Product; quantity: number }[];
  count: number;
  subtotalCents: number;
  currency: string;
  locale: string;
  // …
};
```

### Keep the old pages

If you still need the v1 marketing pages, don't copy the old Bootstrap markup
into v2. Port the content into the Astro or Next example and reuse the token
system. The old pages are available on `master` for reference.

## Cart migration

v1 did not have a real cart. Its dropdown and cart page used static sample items
("Carrot", Rp. 100.000). There is no cart state to migrate.

v1 had no real auth or order history either. The v2 account, orders and tracking
pages use a deliberate localStorage demo (`demo@freshcery.example`, any
password). See `examples/next/lib/account.ts` and replace it with your auth and
order API. The generic REST adapter in `@freshcery/core` is the intended seam for
a real backend.

v2 stores carts under `freshcery.cart.v1` in `localStorage` by default. If you
already ship a cart under a different key, pass it explicitly:

```ts
createCart({ storageKey: "my-store.cart.v1" });
```

## Breaking changes checklist

- [ ] Replace Bootstrap grid classes with your layout of choice (Tailwind or CSS
      grid in the examples).
- [ ] Replace Font Awesome icons with `icon()` from `@freshcery/core`, or your
      own SVG set.
- [ ] Remove jQuery plugins; use native `<dialog>`, CSS scroll-snap, and the
      provided Web Components.
- [ ] Update brand colors via tokens, not by overriding Bootstrap variables.
- [ ] Move product data into a real source (CMS/API) and keep the `Product`
      shape or map to it.
- [ ] Replace the sample images and update `imageAlt`.
- [ ] Wire the checkout to a real payment/order backend (replace the `/api` REST
      stub and the demo order store).
- [ ] Replace the example privacy/terms copy with a reviewed policy if you
      collect data.
- [ ] Re-run accessibility and performance checks.

## Deployment notes

- **Next example:** `pnpm --filter @freshcery/next build` then `next start`.
  Set `NEXT_PUBLIC_SITE_URL` for canonical URLs and Open Graph.
- **Astro example:** static output in `examples/astro/dist`; deploy to any static
  host. Update `site` in `astro.config.mjs`.
- **Vue/vanilla examples:** static `dist` output; deploy anywhere.
- **Images:** run `pnpm sync:assets` before building; the generated `public/`
  copies are gitignored.
- **Node:** use Node 24 in CI and hosting (see `.nvmrc`).

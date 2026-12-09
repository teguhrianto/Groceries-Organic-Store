# Changelog

All notable changes to this project are documented here.

## [Unreleased]

### Added

- `@freshcery/shopify`: a Shopify Storefront API `CommerceAdapter` with catalog
  queries (`listProducts`, `getProduct`), configurable product mapping, and a
  hosted-checkout handoff (`createCheckout`) that re-validates the basket against
  the store before redirecting. See `docs/shopify.md`.
- Core: `CommerceAdapterBase` (only `listProducts` required), `CheckoutLine`,
  `CheckoutOptions`, `CheckoutSession`, `CommerceCapabilities` and `supports()`.
  `CommerceAdapter` keeps its required order methods, so code typed against it
  compiles unchanged; hosted-checkout adapters type themselves as
  `CommerceAdapterBase`.
- Next example: `NEXT_PUBLIC_COMMERCE_PROVIDER=shopify` serves the shop, product,
  home and sitemap from Shopify, with a hosted-checkout page and no orders or
  tracking UI.

### Changed

- The cart's `currency` is now the currency of the products in it (the
  configured currency applies to an empty basket), so a basket priced in another
  currency formats its subtotal correctly.
- Product cards, product pages and JSON-LD no longer show a rating (`0.0 (0)`)
  for products with no reviews.

## [2.0.4] — 2026-12-08

### Changed

- Replaced the editorial landing with the Workbench direction: the product card
  and runtime switch lead, the page closes on the live demo and install, and the
  page uses the shared token system without eyebrow labels or italic display
  accents.
- Added a static documentation page at `/docs/`: quick start, packages,
  components, cart, commerce adapter, tokens and deployment.
- Reference storefront now uses GBP/UK pricing consistently, shows the
  free-delivery threshold and delivery memory in checkout, and presents a full
  confirmation receipt with items, address, window, payment, total due and
  tracking.
- Checkout and product fields now show required labels; the product stepper has
  a visible focus ring; add-to-basket and cart removal expose `View basket` and
  `Undo` toast actions.
- Added a branded route error boundary.
- Product-card and quantity-stepper SSR fallbacks now hydrate in place, removing
  the product-route hydration warning.

### Note

- `2.0.4` supersedes the earlier `2.0.3` stage so the published tarballs include
  these package-level changes. The `2.0.3` stage can be discarded.

## [2.0.3] — 2026-12-08

### Fixed

- `FcQuantityStepper` now exposes writable `min`, `max` and `step` properties.
  React assigns these as element properties, so the getter-only accessors
  crashed the product detail page at hydration time. Added a regression test.

## [2.0.2] — 2026-12-08

### Added

- Framework-agnostic toast notifications with success/error/info tones,
  auto-dismiss and accessible live regions.
- Loading states and shimmer skeletons for route changes, account, checkout,
  forms and image surfaces.
- Reduced-motion-aware micro-interactions for add-to-cart, cart badge updates
  and drawer actions.
- Reusable `paginate()` core utility and URL-driven shop pagination in the Next
  reference storefront.
- Shared React `Button`, `Field`, `Input`, `Select` and `Textarea` primitives,
  used by every Next form; the native Astro/Vue/vanilla forms share the same
  `fc-btn` / `fc-field` / `fc-input` classes.

## [2.0.1] — 2026-12-08

### Changed

- First staged OIDC release after `2.0.0`. The trusted publisher uses the
  `npm stage publish` permission; CI staged all five packages, a maintainer
  approved them with 2FA, and `2.0.1` is now live on npm.
- Release workflow installs npm 11.19.1 for `npm stage publish` support.
- Version bump only: no runtime or API changes from `2.0.0`.

## [2.0.0] — 2026-12-08

The framework-agnostic rewrite.

### Added

- `@freshcery/tokens`: token JSON → CSS variables, Tailwind v4 theme, TypeScript
  helpers, light/dark palettes and reduced-motion overrides.
- `@freshcery/core`: zero-runtime-dependency product schema, 18-item catalog,
  `Intl` money helpers, local-first cart store, SSR markup, inline SVG icons and
  five light-DOM Web Components:
  `<fc-product-card>`, `<fc-quantity-stepper>`, `<fc-cart-badge>`,
  `<fc-cart-drawer>`, `<fc-theme-toggle>`.
- `@freshcery/react`: `CartProvider`, `useCart`, `ProductCard`, `CartBadge`,
  `CartDrawer`, `QuantityStepper`, `ThemeToggle`.
- `@freshcery/vue`: `FreshceryPlugin`, `useCart` and the same component set.
- `@freshcery/astro`: `.astro` wrappers with server-rendered fallback markup.
- Four runnable storefronts: Next.js 16, Astro 7 + Tailwind v4, Vue 3 + Vite 8,
  and plain HTML + TypeScript.
- Full browse → basket → checkout demo flows; native `<dialog>` checkout in the
  vanilla demo.
- Generic REST `CommerceAdapter` (`createRestCommerceAdapter`) with typed orders,
  tracking stops, normalized `CommerceError` handling and 44 core tests.
- Complete Next.js account surface: demo login/register, dashboard, transactions
  list, order detail with live delivery tracking, and settings.
- Journal (list + article detail) in Next and Astro, with JSON-LD, sharing and
  related posts.
- Privacy, terms and contact pages, with example legal copy clearly marked.
- Demo REST backend in the Next example (`/api/products`, `/api/orders`) wired to
  checkout; `NEXT_PUBLIC_COMMERCE_API_URL` switches to a real backend.
- Public npm publishing setup: `publishConfig.access`, tokenless OIDC trusted
  publishing via GitHub Actions, a tag-driven release workflow with provenance,
  a trust-configuration helper and a publishing runbook.
- 44 core tests with Vitest and happy-dom.
- CI workflow, pnpm workspace, shared asset pipeline, architecture, positioning
  and migration docs.
- New brand system, 18 real products, 6 growers, light/dark themes and a
  consistent editorial visual language.

### Changed

- Replaced Bootstrap 4, jQuery, O2System UI, Owl Carousel, Cloud Zoom, TouchSpin,
  Pace, Font Awesome and the SCSS override layer.
- Replaced Montserrat/Lato/SB Bistro with Fraunces and Inter.
- Replaced the pink primary with a forest/cream/clay organic palette.
- Replaced static sample cart markup with a typed, persisted cart store.
- Rewrote `README.md` around the new positioning and integration paths.

### Removed

- All legacy standalone HTML pages and their duplicated navigation/footer.
- `assets/css`, `assets/js`, `assets/sass`, `assets/fonts`, `assets/packages`,
  `assets/img` and `assets/media`.
- The fixed "John Doe" account/cart dropdown and placeholder Rp. prices.

### Migration

See [docs/migration-v1-to-v2.md](docs/migration-v1-to-v2.md). The original
template remains on the `master` branch.

## [1.0.0] — 2018

- Bootstrap 4 ecommerce template with 14 pages, O2System UI, jQuery, Owl
  Carousel, Pace and Font Awesome.
- MIT licensed, originally by [Teguh Rianto](https://github.com/teguhrianto).

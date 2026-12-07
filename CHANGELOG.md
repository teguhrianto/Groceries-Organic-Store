# Changelog

All notable changes to this project are documented here.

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
- 36 core tests with Vitest and happy-dom.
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

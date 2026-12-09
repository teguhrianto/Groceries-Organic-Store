# @freshcery/core

Zero-runtime-dependency commerce primitives for organic and farm-direct
storefronts.

- `Product` / `Category` schema and an 18-item demo catalog.
- `createCart()` — typed, local-first cart with persistence, stock clamping,
  free-delivery progress and cross-tab sync.
- `formatMoney()` / `formatRating()` / `discountPercent()`.
- Five accessible, light-DOM Web Components:
  `<fc-product-card>`, `<fc-quantity-stepper>`, `<fc-cart-badge>`,
  `<fc-cart-drawer>`, `<fc-theme-toggle>`.
- `createRestCommerceAdapter()` with a typed `CommerceAdapter` contract for
  products, orders and tracking, plus `createCheckout` / `supports()` for
  hosted-checkout backends such as [`@freshcery/shopify`](../shopify).
- SSR fallback markup for React/Vue/Astro adapters.
- Inline SVG icon set, theme helpers and component CSS.

## Install

```bash
pnpm add @freshcery/core @freshcery/tokens
```

```js
import "@freshcery/tokens/tokens.css";
import "@freshcery/core/styles.css";
import { defineFreshcery, products } from "@freshcery/core";

defineFreshcery();
document.querySelector("fc-product-card").product = products[0];
```

```html
<fc-product-card></fc-product-card>
<fc-cart-badge label="Basket"></fc-cart-badge>
<fc-cart-drawer checkout-url="/checkout" shop-url="/shop"></fc-cart-drawer>
```

## Cart

```ts
import { createCart } from "@freshcery/core";

const cart = createCart({
  currency: "USD",
  storageKey: "my-store.cart.v1",
  freeShippingThresholdCents: 6000,
});

cart.add(product, 2);
cart.setQuantity(product.id, 1);
cart.subscribe((state) => console.log(state.count, state.subtotalCents));
```

Pass `storage: null` for SSR/tests, or use `createMemoryStorage()`.

## Commerce adapter

```ts
import { createRestCommerceAdapter } from "@freshcery/core";

const commerce = createRestCommerceAdapter({ baseUrl: "https://api.example.com" });
const products = await commerce.listProducts();
const order = await commerce.createOrder(input);
```

Hosted-checkout backends (no order API) implement `createCheckout(lines)` and
set `capabilities`; use `supports(adapter, "orders" | "hostedCheckout")` before
calling the optional methods.

Endpoints: `GET /products`, `GET /orders`, `GET /orders/:id`, `POST /orders`.
The adapter sends product ids and quantities only, so the backend owns pricing,
stock and totals. Errors are thrown as `CommerceError`.

## Pagination

`paginate(items, page, pageSize)` returns a clamped page slice plus
`page`, `pageCount`, `total`, `start`, `end`, `hasPrevious`, `hasNext` and a
`pages` array. Invalid URL params are normalized instead of throwing.

```ts
import { paginate } from "@freshcery/core";

const results = paginate(products, Number(searchParams.get("page")), 9);
```

## SSR

`defineFreshcery()` is a no-op on the server. Use the shared renderers to output
markup before hydration:

```ts
import { productCardFallback, quantityStepperFallback, cartBadgeFallback } from "@freshcery/core";
```

## Styling

All components use light DOM, `.fc-*` classes and `--fc-*` variables. Import
`@freshcery/tokens/tokens.css` for the palette and dark mode, then
`@freshcery/core/styles.css` for the components. Override any variable or class
without Shadow DOM barriers.

## Tests

```bash
pnpm test
```

49 tests cover cart maths, persistence, corruption handling, catalog integrity,
markup escaping, element hydration, drawer behaviour, theme toggling and the
generic REST commerce adapter.

MIT licensed.

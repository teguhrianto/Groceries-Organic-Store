# @freshcery/shopify

Shopify Storefront API adapter for [Freshcery UI](https://github.com/teguhrianto/Groceries-Organic-Store).
It implements the `CommerceAdapterBase` contract from `@freshcery/core`: product
catalog, product lookup by handle, and a hand-off to Shopify's hosted checkout.
Zero runtime dependencies beyond `@freshcery/core`.

```bash
pnpm add @freshcery/shopify @freshcery/core
```

```ts
import { createShopifyAdapter } from "@freshcery/shopify";

const commerce = createShopifyAdapter({
  domain: "my-store.myshopify.com",
  storefrontToken: "…", // the public Storefront access token
});

const products = await commerce.listProducts();

const session = await commerce.createCheckout(
  cart.lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
);
window.location.assign(session.url);
```

- Each Shopify product maps to one Freshcery `Product` (first available variant).
  Configure categories, units, ratings and notes with `mapping`.
- `createCheckout` re-validates the basket against the store, drops unavailable
  lines (reported in `removedProductIds`), creates a Shopify cart and returns its
  checkout URL.
- The Storefront API has no order API, so `capabilities` is
  `{ orders: false, hostedCheckout: true }`. Use `supports(adapter, "orders")`
  from `@freshcery/core` before calling order methods.

Setup, scopes, every option, the mapping table and limitations are in
[docs/shopify.md](../../docs/shopify.md).

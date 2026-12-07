# @freshcery/astro

Astro components for [Freshcery UI](https://github.com/teguhrianto/Groceries-Organic-Store).

```bash
pnpm add @freshcery/astro @freshcery/core @freshcery/tokens astro
```

## Usage

```astro
---
import ProductCard from "@freshcery/astro/ProductCard.astro";
import CartBadge from "@freshcery/astro/CartBadge.astro";
import CartDrawer from "@freshcery/astro/CartDrawer.astro";
import { products } from "@freshcery/core";
---

<CartBadge label="Basket" />

<div class="grid">
  {products.slice(0, 4).map((product) => <ProductCard product={product} />)}
</div>

<CartDrawer checkoutUrl="/checkout" shopUrl="/shop" />

<script>
  import { defineFreshcery } from "@freshcery/core";
  defineFreshcery();
</script>
```

Available components:

- `ProductCard.astro`
- `QuantityStepper.astro`
- `CartBadge.astro`
- `CartDrawer.astro`
- `ThemeToggle.astro`

Each wrapper server-renders fallback markup and loads the core script. Import
`@freshcery/tokens/tokens.css` and `@freshcery/core/styles.css` in your layout.

Requires Astro 6+. MIT licensed.

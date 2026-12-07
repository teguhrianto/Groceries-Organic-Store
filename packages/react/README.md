# @freshcery/react

React bindings for [Freshcery UI](https://github.com/teguhrianto/Groceries-Organic-Store).

```bash
pnpm add @freshcery/react @freshcery/core @freshcery/tokens react
```

## Usage

```tsx
import { CartProvider, CartBadge, ProductCard, CartDrawer } from "@freshcery/react";

export function App() {
  return (
    <CartProvider>
      <header>
        <CartBadge label="Basket" />
      </header>
      <ProductCard product={product} />
      <CartDrawer checkoutUrl="/checkout" shopUrl="/shop" />
    </CartProvider>
  );
}
```

```tsx
import { useCart } from "@freshcery/react";

function CartCount() {
  const { count, add, remove, setQuantity, clear } = useCart();
  return <p>{count} items</p>;
}
```

## Notes

- The package is a `"use client"` boundary, but components still server-render
  in Next.js. `useCart` uses a hydration-safe empty server snapshot.
- `CartProvider` accepts a custom store and points the shared Web Components at
  it on the client. Use a single provider per page.
- `ProductCard` server-renders shared fallback HTML and upgrades in place.
- `onAdd` is only available from client components; server components can render
  cards without callbacks.
- `QuantityStepper` is client-only (no fallback) to avoid controlled-input
  re-renders of its internal DOM.

Requires React 18.2+ (React 19 recommended). MIT licensed.

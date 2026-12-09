"use client";

import type { ReactNode } from "react";
import { createCart } from "@freshcery/core";
import { CartProvider } from "@freshcery/react";

/**
 * Cart shared by the storefront. Its currency and locale come from
 * NEXT_PUBLIC_STORE_CURRENCY / NEXT_PUBLIC_STORE_LOCALE so a Shopify store
 * priced in another currency formats the basket correctly.
 */
const cart = createCart({
  currency: process.env.NEXT_PUBLIC_STORE_CURRENCY ?? "GBP",
  locale: process.env.NEXT_PUBLIC_STORE_LOCALE ?? "en-GB",
});

export function StoreCartProvider({ children }: { children: ReactNode }) {
  return <CartProvider cart={cart}>{children}</CartProvider>;
}

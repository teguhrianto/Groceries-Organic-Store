"use client";

import * as React from "react";
import {
  cartBadgeFallback,
  defineFreshcery,
  getDefaultCart,
  productCardFallback,
  quantityStepperFallback,
  setDefaultCart,
  themeToggleFallback,
} from "@freshcery/core";
import type { CartState, CartStore, Product } from "@freshcery/core";

export { showToast } from "@freshcery/core";
export type { ToastOptions, ToastTone } from "@freshcery/core";
export { Button, Field, Input, Select, Textarea } from "./ui.js";
export type { ButtonProps, ButtonSize, ButtonVariant, FieldProps } from "./ui.js";

const CartContext = React.createContext<CartStore | null>(null);

export interface CartProviderProps {
  cart?: CartStore;
  children: React.ReactNode;
}

/** Provide an isolated cart store to a React subtree. */
export function CartProvider({ cart, children }: CartProviderProps): React.ReactElement {
  const store = React.useMemo(() => {
    const next = cart ?? getDefaultCart();
    // Elements are framework-agnostic and read the shared store. Keep them in
    // sync with the provider when the app injects a custom cart on the client.
    if (typeof window !== "undefined") setDefaultCart(next);
    return next;
  }, [cart]);
  return <CartContext.Provider value={store}>{children}</CartContext.Provider>;
}

export function useCartStore(): CartStore {
  return React.useContext(CartContext) ?? getDefaultCart();
}

function emptySnapshot(state: CartState): CartState {
  return {
    lines: [],
    count: 0,
    subtotalCents: 0,
    currency: state.currency,
    locale: state.locale,
    freeShippingThresholdCents: state.freeShippingThresholdCents,
    amountToFreeShippingCents: state.freeShippingThresholdCents,
    updatedAt: 0,
  };
}

export interface UseCartResult extends CartState {
  cart: CartStore;
  add: (product: Product, quantity?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  increment: (productId: string, delta?: number) => void;
  clear: () => void;
}

/** Subscribe to the cart store with a hydration-safe server snapshot. */
export function useCart(): UseCartResult {
  const cart = useCartStore();
  const serverSnapshot = React.useMemo(() => emptySnapshot(cart.getState()), [cart]);
  const state = React.useSyncExternalStore(
    cart.subscribe,
    cart.getState,
    () => serverSnapshot,
  );

  return React.useMemo(
    () => ({
      ...state,
      cart,
      add: (product, quantity) => cart.add(product, quantity),
      remove: (productId) => cart.remove(productId),
      setQuantity: (productId, quantity) => cart.setQuantity(productId, quantity),
      increment: (productId, delta) => cart.increment(productId, delta),
      clear: () => cart.clear(),
    }),
    [state, cart],
  );
}

export interface ProductCardProps {
  product: Product;
  baseUrl?: string;
  className?: string;
  priority?: boolean;
  onAdd?: (product: Product) => void;
}

/**
 * SSR-friendly product card. Server mark-up is rendered from the shared string
 * renderer, then the <fc-product-card> element hydrates it in place.
 */
export const ProductCard = React.forwardRef<HTMLElement, ProductCardProps>(function ProductCard(
  { product, baseUrl, className, priority = false, onAdd },
  forwardedRef,
) {
  const elementRef = React.useRef<HTMLElement | null>(null);

  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      elementRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  React.useEffect(() => {
    defineFreshcery();
  }, []);

  React.useEffect(() => {
    const element = elementRef.current as (HTMLElement & { product?: Product }) | null;
    if (!element) return;
    element.product = product;
    if (!onAdd) return;
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ product: Product }>).detail;
      onAdd(detail.product);
    };
    element.addEventListener("fc:add-to-cart", handler);
    return () => element.removeEventListener("fc:add-to-cart", handler);
  }, [product, onAdd]);

  return React.createElement("fc-product-card", {
    ref: setRef,
    suppressHydrationWarning: true,
    "product-data": JSON.stringify(product),
    "base-url": baseUrl,
    className,
    priority: priority ? "" : undefined,
    dangerouslySetInnerHTML: {
      __html: productCardFallback(product, { baseUrl, priority }),
    },
  });
});

export interface CartBadgeProps {
  label?: string;
  className?: string;
}

export function CartBadge({ label = "Basket", className }: CartBadgeProps): React.ReactElement {
  React.useEffect(() => {
    defineFreshcery();
  }, []);
  return React.createElement("fc-cart-badge", {
    label,
    className,
    dangerouslySetInnerHTML: { __html: cartBadgeFallback(0, label) },
  });
}

export interface CartDrawerProps {
  checkoutUrl?: string;
  shopUrl?: string;
  baseUrl?: string;
  locale?: string;
}

/** Mount once per app. Opens in response to any `<fc-cart-badge>` click. */
export function CartDrawer({
  checkoutUrl = "/checkout",
  shopUrl = "/shop",
  baseUrl = "/products",
  locale,
}: CartDrawerProps): React.ReactElement {
  React.useEffect(() => {
    defineFreshcery();
  }, []);
  return React.createElement("fc-cart-drawer", {
    "checkout-url": checkoutUrl,
    "shop-url": shopUrl,
    "base-url": baseUrl,
    locale,
  });
}

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Client-side quantity control backed by <fc-quantity-stepper>. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  size,
  className,
}: QuantityStepperProps): React.ReactElement {
  const elementRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    defineFreshcery();
    const element = elementRef.current as (HTMLElement & { value: number }) | null;
    if (!element) return;
    element.value = value;
    const handler = (event: Event) => {
      onChange((event as CustomEvent<{ value: number }>).detail.value);
    };
    element.addEventListener("fc:change", handler);
    return () => element.removeEventListener("fc:change", handler);
  }, [value, onChange]);

  React.useEffect(() => {
    const element = elementRef.current as (HTMLElement & { value: number }) | null;
    if (element && element.value !== value) element.value = value;
  }, [value]);

  return React.createElement("fc-quantity-stepper", {
    ref: elementRef,
    suppressHydrationWarning: true,
    value: String(value),
    min: String(min),
    max: String(max),
    label,
    size,
    className,
    // Keep the server mark-up identical to the custom element's initial
    // fallback; the element hydrates it in place instead of replacing it.
    dangerouslySetInnerHTML: {
      __html: quantityStepperFallback(1, label),
    },
  });
}

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps = {}): React.ReactElement {
  React.useEffect(() => {
    defineFreshcery();
  }, []);
  return React.createElement("fc-theme-toggle", {
    className,
    dangerouslySetInnerHTML: { __html: themeToggleFallback() },
  });
}

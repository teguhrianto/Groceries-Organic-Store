import { FcCartBadge } from "./elements/cart-badge.js";
import { FcCartDrawer } from "./elements/cart-drawer.js";
import { FcProductCard } from "./elements/product-card.js";
import { FcQuantityStepper } from "./elements/quantity-stepper.js";
import { FcThemeToggle } from "./elements/theme-toggle.js";

export const freshceryElements = {
  "fc-product-card": FcProductCard,
  "fc-quantity-stepper": FcQuantityStepper,
  "fc-cart-badge": FcCartBadge,
  "fc-cart-drawer": FcCartDrawer,
  "fc-theme-toggle": FcThemeToggle,
} as const;

export type FreshceryElementName = keyof typeof freshceryElements;

/**
 * Register every Freshcery custom element. Safe to call multiple times and
 * safe to call during SSR (it becomes a no-op).
 */
export function defineFreshcery(): void {
  if (typeof window === "undefined" || typeof window.customElements === "undefined") return;
  for (const [name, constructor] of Object.entries(freshceryElements)) {
    if (!window.customElements.get(name)) {
      window.customElements.define(name, constructor as CustomElementConstructor);
    }
  }
}

export function isFreshceryDefined(): boolean {
  if (typeof window === "undefined" || typeof window.customElements === "undefined") return false;
  return Object.keys(freshceryElements).every((name) => Boolean(window.customElements.get(name)));
}

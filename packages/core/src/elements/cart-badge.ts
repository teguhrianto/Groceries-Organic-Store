import { getDefaultCart } from "../cart.js";
import { cartBadgeFallback } from "../markup.js";
import type { CartState } from "../types.js";
import { HTMLElementBase } from "./base.js";

/**
 * <fc-cart-badge label="Basket"> — live item count that opens the drawer.
 */
export class FcCartBadge extends HTMLElementBase {
  static observedAttributes = ["label"];

  private unsubscribe?: () => void;
  private controller?: AbortController;
  private rendered = false;

  connectedCallback(): void {
    this.controller?.abort();
    this.controller = new AbortController();
    this.addEventListener("click", this.handleClick, { signal: this.controller.signal });
    if (!this.rendered) {
      this.innerHTML = cartBadgeFallback(0, this.getAttribute("label") ?? "Basket");
      this.rendered = true;
    }
    this.unsubscribe = getDefaultCart().subscribe(this.sync);
    this.sync(getDefaultCart().getState());
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    this.controller?.abort();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.sync(getDefaultCart().getState());
  }

  private sync = (state: CartState): void => {
    const count = this.querySelector<HTMLElement>(".fc-cart-badge__count");
    const label = this.querySelector<HTMLElement>(".fc-cart-badge__label");
    const button = this.querySelector<HTMLButtonElement>(".fc-cart-badge");
    if (label) label.textContent = this.getAttribute("label") ?? "Basket";
    if (count) {
      count.textContent = String(state.count);
      count.dataset.empty = String(state.count === 0);
    }
    if (button) {
      button.setAttribute(
        "aria-label",
        state.count === 0 ? "Open basket" : `Open basket, ${state.count} item${state.count === 1 ? "" : "s"}`,
      );
    }
  };

  private handleClick = (): void => {
    document.dispatchEvent(new CustomEvent("fc:cart-open"));
  };
}

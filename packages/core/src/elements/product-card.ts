import { getDefaultCart } from "../cart.js";
import { showToast } from "../toast.js";
import { icon } from "../icons.js";
import { productCardMarkup } from "../markup.js";
import type { Product } from "../types.js";
import { HTMLElementBase } from "./base.js";

function parseProduct(raw: string | null): Product | undefined {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw) as Product;
    if (!value || typeof value !== "object" || typeof value.id !== "string") return undefined;
    return value;
  } catch {
    return undefined;
  }
}

/**
 * <fc-product-card product-data='{"id":"..."}'>
 *
 * The element hydrates SSR fallback markup in place, then takes over the
 * interactive add-to-cart behaviour. Light DOM keeps styling and SEO simple.
 */
export class FcProductCard extends HTMLElementBase {
  static observedAttributes = ["product-data", "base-url", "locale", "priority"];

  private productValue: Product | undefined;
  private hasProductProperty = false;
  private controller?: AbortController;
  private resetTimer?: ReturnType<typeof setTimeout>;

  get product(): Product | undefined {
    return this.productValue;
  }

  set product(value: Product | undefined) {
    this.productValue = value;
    this.hasProductProperty = true;
    if (this.isConnected) this.render();
  }

  connectedCallback(): void {
    if (!this.productValue) {
      this.productValue = parseProduct(this.getAttribute("product-data"));
    }
    this.controller?.abort();
    this.controller = new AbortController();
    this.addEventListener("click", this.handleClick, { signal: this.controller.signal });
    // React SSR ships a non-interactive fallback card. Do not replace it
    // synchronously: the custom element may upgrade before React hydrates.
    // Hydrate in place, then swap to the interactive card on the next frame.
    if (this.querySelector("[data-fc-product-card]")) {
      requestAnimationFrame(() => {
        if (this.isConnected) this.render();
      });
    } else {
      this.render();
    }
  }

  disconnectedCallback(): void {
    this.controller?.abort();
    if (this.resetTimer) clearTimeout(this.resetTimer);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === "product-data") {
      const parsed = parseProduct(value);
      if (parsed) this.productValue = parsed;
      if (this.isConnected) this.render();
      return;
    }
    if (this.isConnected) this.render();
  }

  private render(): void {
    if (!this.productValue) return;
    const locale = this.getAttribute("locale") ?? undefined;
    this.innerHTML = productCardMarkup(this.productValue, {
      baseUrl: this.getAttribute("base-url") ?? undefined,
      locale,
      priority: this.hasAttribute("priority"),
      interactive: true,
    });
  }

  private handleClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    const button = target?.closest<HTMLButtonElement>("[data-fc-add]");
    if (!button || button.disabled || !this.productValue) return;

    const product = this.productValue;
    getDefaultCart().add(product, 1);
    showToast(`Added ${product.name} to your basket.`, {
      action: {
        label: "View basket",
        onClick: () => document.dispatchEvent(new CustomEvent("fc:cart-open")),
      },
    });

    const label = button.querySelector<HTMLElement>(".fc-add__text");
    const iconSlot = button.querySelector<HTMLElement>(".fc-add__icon");
    const status = this.querySelector<HTMLElement>("[data-fc-status]");
    button.classList.add("is-added");
    if (label) label.textContent = "Added";
    if (iconSlot) iconSlot.innerHTML = icon("check", 16);
    if (status) status.textContent = `Added 1 ${product.name} to your basket.`;

    this.dispatchEvent(
      new CustomEvent<{ product: Product; quantity: number }>("fc:add-to-cart", {
        detail: { product, quantity: 1 },
        bubbles: true,
        composed: true,
      }),
    );

    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      button.classList.remove("is-added");
      if (label) label.textContent = "Add";
      if (iconSlot) iconSlot.innerHTML = icon("plus", 16);
    }, 1600);
  };
}

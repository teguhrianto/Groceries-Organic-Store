import { getDefaultCart } from "../cart.js";
import { showToast } from "../toast.js";
import { cartDrawerMarkup } from "../markup.js";
import type { CartState } from "../types.js";
import { HTMLElementBase } from "./base.js";

interface FocusDescriptor {
  action?: string;
  id?: string;
  close?: boolean;
}

/**
 * <fc-cart-drawer checkout-url="/checkout" shop-url="/shop">
 *
 * Single source of cart UI. Listens for `fc:cart-open`, traps focus, restores
 * focus on close, and re-renders from the shared cart store.
 */
export class FcCartDrawer extends HTMLElementBase {
  static observedAttributes = ["open", "checkout-url", "shop-url", "base-url", "locale"];

  private state!: CartState;
  private unsubscribe?: () => void;
  private controller?: AbortController;
  private documentController?: AbortController;
  private wasOpen = false;
  private lastFocused: HTMLElement | null = null;
  private scrollLocked = false;

  connectedCallback(): void {
    this.state = getDefaultCart().getState();
    this.controller?.abort();
    this.controller = new AbortController();
    this.addEventListener("click", this.handleClick, { signal: this.controller.signal });

    this.documentController?.abort();
    this.documentController = new AbortController();
    document.addEventListener("keydown", this.handleKeydown, {
      signal: this.documentController.signal,
    });
    document.addEventListener("fc:cart-open", this.handleOpenRequest as EventListener, {
      signal: this.documentController.signal,
    });

    this.render(false);
    this.unsubscribe = getDefaultCart().subscribe((state) => {
      this.state = state;
      this.render(true);
    });
    this.syncOpen();
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    this.controller?.abort();
    this.documentController?.abort();
    this.unlockScroll();
  }

  get isOpen(): boolean {
    return this.hasAttribute("open");
  }

  show(): void {
    this.setAttribute("open", "");
  }

  hide(): void {
    this.removeAttribute("open");
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected || !this.state) return;
    if (name === "open") {
      this.syncOpen();
      return;
    }
    this.render(true);
  }

  private render(preserveFocus: boolean): void {
    if (!this.state) return;
    const focus = preserveFocus && this.isOpen ? this.captureFocus() : null;
    this.innerHTML = cartDrawerMarkup(this.state, {
      baseUrl: this.getAttribute("base-url") ?? undefined,
      checkoutUrl: this.getAttribute("checkout-url") ?? undefined,
      shopUrl: this.getAttribute("shop-url") ?? undefined,
      locale: this.getAttribute("locale") ?? undefined,
    });
    this.querySelector<HTMLElement>("[data-fc-drawer]")?.classList.toggle("is-open", this.isOpen);
    if (this.isOpen) {
      if (!this.restoreFocus(focus)) this.focusInitial();
    }
  }

  private syncOpen(): void {
    const open = this.isOpen;
    this.querySelector<HTMLElement>("[data-fc-drawer]")?.classList.toggle("is-open", open);

    if (open) {
      this.removeAttribute("inert");
      this.setAttribute("aria-hidden", "false");
      if (!this.wasOpen) {
        this.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        this.lockScroll();
        requestAnimationFrame(() => this.focusInitial());
      }
    } else {
      if (this.wasOpen) {
        this.unlockScroll();
        this.restoreFocus(null, true);
      }
      this.setAttribute("inert", "");
      this.setAttribute("aria-hidden", "true");
    }
    this.wasOpen = open;
  }

  private focusInitial(): void {
    if (!this.isOpen) return;
    const close = this.querySelector<HTMLElement>(".fc-drawer__head [data-fc-close]");
    const panel = this.querySelector<HTMLElement>(".fc-drawer__panel");
    (close ?? panel)?.focus();
  }

  private captureFocus(): FocusDescriptor | null {
    const active = document.activeElement as HTMLElement | null;
    if (!active || !this.contains(active)) return null;
    return {
      action: active.dataset.fcAction,
      id: active.dataset.fcId,
      close: active.hasAttribute("data-fc-close"),
    };
  }

  private restoreFocus(descriptor: FocusDescriptor | null, fallback = false): boolean {
    if (descriptor?.close) {
      const close = this.querySelector<HTMLElement>(".fc-drawer__head [data-fc-close]");
      if (close) {
        close.focus();
        return true;
      }
    }
    if (descriptor?.action && descriptor.id) {
      const target = this.querySelector<HTMLElement>(
        `[data-fc-action="${descriptor.action}"][data-fc-id="${descriptor.id}"]`,
      );
      if (target) {
        target.focus();
        return true;
      }
    }
    if (fallback && this.lastFocused?.isConnected) {
      this.lastFocused.focus();
      return true;
    }
    if (fallback) return false;
    return false;
  }

  private lockScroll(): void {
    if (this.scrollLocked) return;
    document.documentElement.classList.add("fc-scroll-lock");
    this.scrollLocked = true;
  }

  private unlockScroll(): void {
    if (!this.scrollLocked) return;
    document.documentElement.classList.remove("fc-scroll-lock");
    this.scrollLocked = false;
  }

  private handleClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (!target) return;

    if (target.closest("[data-fc-checkout]")) {
      this.hide();
      return;
    }

    if (target.closest("[data-fc-close]")) {
      this.hide();
      return;
    }

    const actionEl = target.closest<HTMLElement>("[data-fc-action]");
    if (!actionEl) return;
    const productId = actionEl.dataset.fcId;
    if (!productId) return;
    const cart = getDefaultCart();

    switch (actionEl.dataset.fcAction) {
      case "inc":
        cart.increment(productId, 1);
        break;
      case "dec":
        cart.increment(productId, -1);
        break;
      case "remove": {
        const line = cart.getState().lines.find((item) => item.product.id === productId);
        cart.remove(productId);
        if (line) {
          showToast(`${line.product.name} removed from your basket.`, {
            tone: "info",
            action: {
              label: "Undo",
              onClick: () => cart.add(line.product, line.quantity),
            },
          });
        }
        break;
      }
    }
  };

  private handleOpenRequest = (): void => {
    this.show();
  };

  private handleKeydown = (event: KeyboardEvent): void => {
    if (!this.isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      this.hide();
      return;
    }

    if (event.key !== "Tab") return;
    const panel = this.querySelector<HTMLElement>(".fc-drawer__panel");
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (focusable.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !panel.contains(active))) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
      event.preventDefault();
      first?.focus();
    }
  };
}

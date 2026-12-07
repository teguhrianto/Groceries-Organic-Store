import {
  defineFreshcery,
  escapeHtml,
  formatMoney,
  getDefaultCart,
  getProductsByCategory,
  icon,
  type CategoryId,
  type Product,
} from "@freshcery/core";
import "@freshcery/tokens/tokens.css";
import "@freshcery/core/styles.css";
import "./style.css";

defineFreshcery();

const grid = document.querySelector<HTMLElement>("#product-grid");
const count = document.querySelector<HTMLElement>("#product-count");
const chips = document.querySelector<HTMLElement>("#chips");
const cart = getDefaultCart();

let active: CategoryId | "all" = "all";

function renderProducts(): void {
  if (!grid) return;
  const items = getProductsByCategory(active);
  grid.replaceChildren();
  for (const product of items) {
    const card = document.createElement("fc-product-card") as HTMLElement & {
      product: Product;
    };
    card.product = product;
    grid.append(card);
  }
  if (count) count.textContent = String(items.length);
}

chips?.addEventListener("click", (event) => {
  const button = (event.target as Element | null)?.closest<HTMLButtonElement>("[data-category]");
  if (!button) return;
  active = (button.dataset.category ?? "all") as CategoryId | "all";
  chips.querySelectorAll<HTMLButtonElement>("[data-category]").forEach((chip) => {
    chip.classList.toggle("is-active", chip === button);
  });
  renderProducts();
});

renderProducts();

const year = document.querySelector<HTMLElement>("#year");
if (year) year.textContent = String(new Date().getFullYear());

/* ------------------------------------------------------------------ *
 * Demo checkout dialog. The cart drawer links to #demo-checkout.
 * ------------------------------------------------------------------ */

const dialog = document.querySelector<HTMLDialogElement>("#demo-checkout");
const root = document.querySelector<HTMLElement>("#checkout-root");
let confirmation: { orderNumber: string; total: number } | null = null;

function renderCheckout(): void {
  if (!root) return;

  if (confirmation) {
    root.innerHTML = `<div class="dialog-card dialog-card--center">
      <span class="dialog-icon">${icon("check", 28)}</span>
      <p class="fc-eyebrow">Order confirmed</p>
      <h2>Thank you, friend.</h2>
      <p class="dialog-lede">Your order <strong>${confirmation.orderNumber}</strong> is with the growers. This is a demo — no payment was taken.</p>
      <dl class="dialog-totals">
        <div><dt>Total paid</dt><dd>${formatMoney(confirmation.total, "USD")}</dd></div>
        <div><dt>Delivery</dt><dd>Tomorrow, 8am – 12pm</dd></div>
      </dl>
      <button class="fc-btn" type="button" data-close>Back to the harvest</button>
    </div>`;
    root.querySelector("[data-close]")?.addEventListener("click", () => dialog?.close());
    return;
  }

  const state = cart.getState();
  if (state.lines.length === 0) {
    root.innerHTML = `<div class="dialog-card dialog-card--center">
      <span class="dialog-icon">${icon("basket", 28)}</span>
      <h2>Your basket is empty.</h2>
      <p class="dialog-lede">Add something from the harvest first, then come back.</p>
      <button class="fc-btn" type="button" data-close>Browse the harvest</button>
    </div>`;
    root.querySelector("[data-close]")?.addEventListener("click", () => dialog?.close());
    return;
  }

  const delivery = state.amountToFreeShippingCents === 0 ? 0 : 590;
  const total = state.subtotalCents + delivery;

  root.innerHTML = `<form class="dialog-card" id="checkout-form">
    <div class="dialog-head">
      <div>
        <p class="fc-eyebrow">Demo checkout</p>
        <h2>Almost dinner.</h2>
      </div>
      <button class="fc-icon-btn" type="button" data-close aria-label="Close checkout">${icon("close", 20)}</button>
    </div>

    <div class="dialog-lines">
      ${state.lines
        .map(
          (line) => `<div class="dialog-line">
            <span class="dialog-line__qty">${line.quantity}×</span>
            <span class="dialog-line__name">${escapeHtml(line.product.name)}</span>
            <span class="dialog-line__price">${formatMoney(line.product.priceCents * line.quantity, line.product.currency)}</span>
          </div>`,
        )
        .join("")}
    </div>

    <dl class="dialog-totals">
      <div><dt>Subtotal</dt><dd>${formatMoney(state.subtotalCents, state.currency)}</dd></div>
      <div><dt>Delivery</dt><dd>${delivery === 0 ? "Free" : formatMoney(delivery, state.currency)}</dd></div>
      <div class="dialog-total"><dt>Total</dt><dd>${formatMoney(total, state.currency)}</dd></div>
    </dl>

    <div class="form-grid">
      <label class="fc-field"><span class="fc-label">Full name</span><input class="fc-input" name="name" autocomplete="name" required /></label>
      <label class="fc-field"><span class="fc-label">Email</span><input class="fc-input" name="email" type="email" autocomplete="email" required /></label>
    </div>

    <button class="fc-btn fc-btn--lg dialog-submit" type="submit">Place demo order ${icon("arrow-right", 17)}</button>
    <p class="dialog-note">No payment is taken and no data leaves this browser.</p>
  </form>`;

  root.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => dialog?.close());
  });

  root.querySelector<HTMLFormElement>("#checkout-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const current = cart.getState();
    const fee = current.amountToFreeShippingCents === 0 ? 0 : 590;
    confirmation = {
      orderNumber: `FR-${Date.now().toString(36).toUpperCase()}`,
      total: current.subtotalCents + fee,
    };
    cart.clear();
    renderCheckout();
  });
}

function syncCheckoutHash(): void {
  if (!dialog) return;
  if (location.hash === "#demo-checkout") {
    renderCheckout();
    if (!dialog.open) dialog.showModal();
  } else if (dialog.open) {
    dialog.close();
  }
}

dialog?.addEventListener("close", () => {
  confirmation = null;
  if (location.hash === "#demo-checkout") {
    history.replaceState(null, "", "#products");
  }
});

window.addEventListener("hashchange", syncCheckoutHash);
syncCheckoutHash();

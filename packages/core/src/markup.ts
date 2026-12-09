import { icon } from "./icons.js";
import { discountPercent, formatMoney, formatRating } from "./money.js";
import type { CartState, Product, ProductBadge } from "./types.js";

const badgeLabels: Record<ProductBadge, string> = {
  organic: "Organic",
  local: "Local",
  seasonal: "In season",
  "baked-daily": "Baked today",
  "low-stock": "Low stock",
  sale: "Sale",
  new: "New",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

export function productPath(product: Pick<Product, "slug">, baseUrl = "/products"): string {
  return `${baseUrl.replace(/\/$/, "")}/${product.slug}`;
}

export interface ProductCardOptions {
  baseUrl?: string;
  locale?: string;
  href?: string;
  interactive?: boolean;
  priority?: boolean;
}

function badgeMarkup(product: Product): string {
  const badges: ProductBadge[] = [...product.badges];
  const discount = discountPercent(product.priceCents, product.compareAtCents);
  if (discount && !badges.includes("sale")) badges.unshift("sale");
  return badges
    .slice(0, 2)
    .map(
      (badge) =>
        `<span class="fc-badge fc-badge--${badge}">${badge === "sale" ? `−${discount}%` : badgeLabels[badge]}</span>`,
    )
    .join("");
}

/**
 * Product card markup shared by the Web Component and the SSR fallbacks.
 * Pass `interactive: false` for a no-JS fallback that links to the product.
 */
export function productCardMarkup(product: Product, options: ProductCardOptions = {}): string {
  const locale = options.locale ?? "en-US";
  const href = options.href ?? productPath(product, options.baseUrl);
  const interactive = options.interactive ?? true;
  const soldOut = product.stock < 1;
  const price = formatMoney(product.priceCents, product.currency, locale);
  const compareAt = product.compareAtCents
    ? formatMoney(product.compareAtCents, product.currency, locale)
    : null;
  const notes = product.notes?.slice(0, 2).join(" · ") ?? "";
  const loading = options.priority ? "eager" : "lazy";

  const action = interactive
    ? `<button class="fc-add" type="button" data-fc-add ${
        soldOut ? "disabled" : ""
      } aria-label="Add ${escapeHtml(product.name)} to basket">
         <span class="fc-add__text">${soldOut ? "Sold out" : "Add"}</span>
         <span class="fc-add__icon">${icon(soldOut ? "close" : "plus", 16)}</span>
       </button>`
    : `<a class="fc-add fc-add--link" href="${escapeHtml(href)}" aria-label="View ${escapeHtml(product.name)}">
         <span class="fc-add__text">View</span>
         <span class="fc-add__icon">${icon("arrow-right", 16)}</span>
       </a>`;

  return `<article class="fc-card" data-fc-product-card>
    <a class="fc-card__media" href="${escapeHtml(href)}" tabindex="-1" aria-hidden="true">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageAlt)}" width="900" height="900" loading="${loading}" decoding="async">
      <span class="fc-card__badges">${badgeMarkup(product)}</span>
    </a>
    <div class="fc-card__body">
      <p class="fc-card__farmer">${escapeHtml(product.farmer)}</p>
      <h3 class="fc-card__title"><a href="${escapeHtml(href)}">${escapeHtml(product.name)}</a></h3>
      ${
        notes
          ? `<p class="fc-card__notes">${escapeHtml(notes)}</p>`
          : `<p class="fc-card__notes">${escapeHtml(product.unit)}</p>`
      }
      <div class="fc-card__meta">
        ${
          product.reviewCount > 0
            ? `<span class="fc-rating">${icon("star", 13)} <strong>${formatRating(product.rating)}</strong> <span>(${product.reviewCount})</span></span>
        <span class="fc-dot" aria-hidden="true">·</span>`
            : ""
        }
        <span>${escapeHtml(product.unit)}</span>
      </div>
      <div class="fc-card__footer">
        <p class="fc-price">
          <span class="fc-price__now">${price}</span>
          ${compareAt ? `<s class="fc-price__was">${compareAt}</s>` : ""}
        </p>
        ${action}
      </div>
      <span class="fc-sr-only" data-fc-status role="status" aria-live="polite"></span>
    </div>
  </article>`;
}

export function productCardFallback(product: Product, options: ProductCardOptions = {}): string {
  return productCardMarkup(product, { ...options, interactive: false });
}

export interface CartDrawerOptions {
  baseUrl?: string;
  checkoutUrl?: string;
  shopUrl?: string;
  locale?: string;
}

function cartLineMarkup(
  line: CartState["lines"][number],
  locale: string,
  href: string,
): string {
  const { product, quantity } = line;
  const price = formatMoney(product.priceCents * quantity, product.currency, locale);
  return `<article class="fc-line">
    <a class="fc-line__media" href="${escapeHtml(href)}" tabindex="-1" aria-hidden="true">
      <img src="${escapeHtml(product.image)}" alt="" width="160" height="160" loading="lazy" decoding="async">
    </a>
    <div class="fc-line__info">
      <h3 class="fc-line__title"><a href="${escapeHtml(href)}">${escapeHtml(product.name)}</a></h3>
      <p class="fc-line__meta">${escapeHtml(product.farmer)} · ${escapeHtml(product.unit)}</p>
      <div class="fc-line__controls">
        <div class="fc-mini-stepper" role="group" aria-label="Quantity for ${escapeHtml(product.name)}">
          <button type="button" data-fc-action="dec" data-fc-id="${escapeHtml(product.id)}" aria-label="Decrease ${escapeHtml(product.name)} quantity" ${
            quantity <= 1 ? "disabled" : ""
          }>${icon("minus", 14)}</button>
          <span aria-live="polite">${quantity}</span>
          <button type="button" data-fc-action="inc" data-fc-id="${escapeHtml(product.id)}" aria-label="Increase ${escapeHtml(product.name)} quantity" ${
            quantity >= product.stock ? "disabled" : ""
          }>${icon("plus", 14)}</button>
        </div>
        <button class="fc-line__remove" type="button" data-fc-action="remove" data-fc-id="${escapeHtml(product.id)}">Remove</button>
      </div>
    </div>
    <p class="fc-line__price">${price}</p>
  </article>`;
}

export function cartDrawerMarkup(state: CartState, options: CartDrawerOptions = {}): string {
  const locale = options.locale ?? state.locale;
  const checkoutUrl = options.checkoutUrl ?? "/checkout";
  const shopUrl = options.shopUrl ?? "/shop";
  const baseUrl = options.baseUrl ?? "/products";
  const threshold = state.freeShippingThresholdCents;
  const progress =
    threshold > 0 ? Math.min(100, Math.round((state.subtotalCents / threshold) * 100)) : 100;
  const remaining = formatMoney(state.amountToFreeShippingCents, state.currency, locale);

  const body =
    state.lines.length === 0
      ? `<div class="fc-drawer__empty">
           <span class="fc-drawer__empty-icon">${icon("basket", 30)}</span>
           <h3>Your basket is empty</h3>
           <p>Freshly harvested things are waiting for you.</p>
           <a class="fc-btn" href="${escapeHtml(shopUrl)}" data-fc-close>Browse the harvest ${icon("arrow-right", 16)}</a>
         </div>`
      : `<div class="fc-drawer__lines">
           ${state.lines
             .map((line) =>
               cartLineMarkup(
                 line,
                 locale,
                 productPath(line.product, baseUrl),
               ),
             )
             .join("")}
         </div>`;

  const footer =
    state.lines.length === 0
      ? ""
      : `<footer class="fc-drawer__footer">
           <div class="fc-drawer__total">
             <span>Subtotal</span>
             <strong>${formatMoney(state.subtotalCents, state.currency, locale)}</strong>
           </div>
           <p class="fc-drawer__note">Delivery and taxes are calculated at checkout. Free delivery over ${formatMoney(
             threshold,
             state.currency,
             locale,
           )}.</p>
           <a class="fc-btn fc-btn--lg fc-btn--block" href="${escapeHtml(checkoutUrl)}" data-fc-checkout>
             Checkout ${icon("arrow-right", 17)}
           </a>
           <button class="fc-drawer__continue" type="button" data-fc-close>Keep shopping</button>
         </footer>`;

  return `<div class="fc-drawer" data-fc-drawer>
    <button class="fc-drawer__scrim" type="button" data-fc-close aria-label="Close basket" tabindex="-1"></button>
    <div class="fc-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="fc-drawer-title" tabindex="-1">
      <header class="fc-drawer__head">
        <div>
          <p class="fc-eyebrow">Your basket</p>
          <h2 id="fc-drawer-title">Fresh picks <span class="fc-drawer__count">${state.count}</span></h2>
        </div>
        <button class="fc-icon-btn" type="button" data-fc-close aria-label="Close basket">${icon("close", 20)}</button>
      </header>
      <div class="fc-drawer__shipping">
        <p>${
          state.amountToFreeShippingCents === 0
            ? `<strong>Free delivery unlocked.</strong> Nice one.`
            : `Add <strong>${remaining}</strong> for free delivery.`
        }</p>
        <div class="fc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="Progress towards free delivery">
          <span style="width:${progress}%"></span>
        </div>
      </div>
      <div class="fc-drawer__body">${body}</div>
      ${footer}
    </div>
  </div>`;
}

export function quantityStepperFallback(value = 1, label = "Quantity"): string {
  return `<div class="fc-stepper" role="group" aria-label="${escapeHtml(label)}">
    <button type="button" data-fc-step="-1" aria-label="Decrease quantity" disabled>${icon("minus", 16)}</button>
    <input type="number" value="${value}" min="1" max="99" readonly aria-label="${escapeHtml(label)}">
    <button type="button" data-fc-step="1" aria-label="Increase quantity">${icon("plus", 16)}</button>
  </div>`;
}

export function cartBadgeFallback(count = 0, label = "Basket"): string {
  return `<button class="fc-cart-badge" type="button" aria-label="Open basket${count ? `, ${count} items` : ""}">
    ${icon("basket", 20)}
    <span class="fc-cart-badge__label">${escapeHtml(label)}</span>
    <span class="fc-cart-badge__count" data-empty="${count === 0}">${count}</span>
  </button>`;
}

export function themeToggleFallback(): string {
  return `<button class="fc-theme-toggle" type="button" aria-label="Switch to dark theme" title="Switch theme">${icon("moon", 18)}</button>`;
}

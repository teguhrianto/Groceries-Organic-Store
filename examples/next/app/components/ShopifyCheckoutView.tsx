"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CommerceError,
  formatMoney,
  icon,
  showToast,
  supports,
  type CheckoutSession,
} from "@freshcery/core";
import { Button, useCart } from "@freshcery/react";
import { commerce } from "../../lib/commerce";
import { basketSignature, removedIdsFromError } from "../../lib/checkout-flow";

/**
 * Checkout for hosted-checkout backends (Shopify). The basket is validated
 * against the store, then the browser is redirected to the hosted checkout.
 * If lines were removed or the store's subtotal differs, the shopper sees a
 * notice first and continues with a second click.
 */
export function ShopifyCheckoutView() {
  const cart = useCart();
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The session and notice belong to the basket they were made for: if the basket
  // changes afterwards (drawer, another tab) they are stale and are ignored.
  const [pending, setPending] = useState<{
    session: CheckoutSession;
    notice: string;
    signature: string;
  } | null>(null);
  useEffect(() => setMounted(true), []);

  const signature = basketSignature(cart.lines);
  const active = pending && pending.signature === signature ? pending : null;

  async function onContinue() {
    if (submitting) return;
    if (active) {
      window.location.assign(active.session.url);
      return;
    }
    if (!supports(commerce, "hostedCheckout")) return;

    setError(null);
    setSubmitting(true);
    try {
      const lines = cart.lines;
      const next = await commerce.createCheckout(
        lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
      );

      const removed = new Set(next.removedProductIds ?? []);
      const removedNames = lines
        .filter((line) => removed.has(line.product.id))
        .map((line) => line.product.name);
      removed.forEach((id) => cart.remove(id));

      const localSubtotal = lines
        .filter((line) => !removed.has(line.product.id))
        .reduce((total, line) => total + line.product.priceCents * line.quantity, 0);
      const mismatch =
        typeof next.subtotalCents === "number" && next.subtotalCents !== localSubtotal;

      if (removed.size > 0 || mismatch) {
        const parts: string[] = [];
        if (removed.size > 0) {
          parts.push(
            `${removedNames.join(", ") || "Some items"} ${
              removedNames.length === 1 ? "is" : "are"
            } no longer available and ${removedNames.length === 1 ? "was" : "were"} removed from your basket.`,
          );
        }
        if (mismatch && typeof next.subtotalCents === "number") {
          parts.push(
            `The store's current subtotal is ${formatMoney(
              next.subtotalCents,
              next.currency ?? cart.currency,
            )}.`,
          );
        }
        setPending({
          session: next,
          notice: parts.join(" "),
          signature: basketSignature(lines.filter((line) => !removed.has(line.product.id))),
        });
        return;
      }

      window.location.assign(next.url);
    } catch (caught) {
      // Nothing was available: drop those lines so the basket matches the store.
      removedIdsFromError(caught).forEach((id) => cart.remove(id));
      const message =
        caught instanceof CommerceError || caught instanceof Error
          ? caught.message
          : "We could not start checkout. Please try again.";
      setError(message);
      showToast(message, { tone: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/cart">Basket</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Checkout</span>
          </nav>
          <p className="fc-eyebrow">Last step</p>
          <h1 className="page-hero__title">Checkout</h1>
        </div>
      </section>

      <section className="checkout-page">
        <div className="fc-container">
          {!mounted ? (
            <div className="cart-loading" aria-busy="true" aria-label="Loading basket">
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line" />
            </div>
          ) : cart.lines.length === 0 ? (
            <div className="empty-state empty-state--large">
              <span
                className="empty-state__icon"
                dangerouslySetInnerHTML={{ __html: icon("basket", 30) }}
              />
              <h2>Your basket is empty.</h2>
              <p>Add something from the harvest, then come back to check out.</p>
              <Link className="fc-btn fc-btn--lg" href="/shop">
                Browse the harvest
              </Link>
            </div>
          ) : (
            <div className="checkout-summary" style={{ position: "static", maxWidth: 560, margin: "0 auto" }}>
              <div className="checkout-summary__card">
                <h2>Your basket</h2>
                <div className="checkout-summary__lines">
                  {cart.lines.map((line) => (
                    <div className="checkout-line" key={line.product.id}>
                      <span className="checkout-line__qty">{line.quantity}×</span>
                      <span className="checkout-line__name">{line.product.name}</span>
                      <span className="checkout-line__price">
                        {formatMoney(line.product.priceCents * line.quantity, line.product.currency)}
                      </span>
                    </div>
                  ))}
                </div>
                <dl className="cart-totals">
                  <div className="cart-totals__total">
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(cart.subtotalCents, cart.currency)}</dd>
                  </div>
                </dl>

                {active ? (
                  <p className="checkout-error" role="status">
                    {active.notice}
                  </p>
                ) : null}
                {error ? (
                  <p className="checkout-error" role="alert">
                    {error}
                  </p>
                ) : null}

                <Button
                  size="lg"
                  block
                  type="button"
                  loading={submitting}
                  loadingLabel="Preparing secure checkout…"
                  onClick={onContinue}
                >
                  {active ? "Continue" : "Continue to secure checkout"}
                </Button>
                <p className="checkout-summary__note">
                  Delivery, taxes and payment are completed on the store&apos;s secure checkout page.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, icon } from "@freshcery/core";
import { QuantityStepper, useCart } from "@freshcery/react";

const DELIVERY_FEE = 590;

export function CartView() {
  const cart = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="cart-loading" aria-busy="true" aria-label="Loading basket">
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line" />
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="empty-state empty-state--large">
        <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("basket", 30) }} />
        <h2>Your basket is empty.</h2>
        <p>That is easily fixed. The harvest is particularly good this week.</p>
        <Link className="fc-btn fc-btn--lg" href="/shop">
          Browse the harvest <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
        </Link>
      </div>
    );
  }

  const delivery = cart.amountToFreeShippingCents === 0 ? 0 : DELIVERY_FEE;
  const total = cart.subtotalCents + delivery;

  return (
    <div className="cart-layout">
      <div className="cart-lines">
        <div className="cart-lines__head">
          <h2>
            {cart.count} {cart.count === 1 ? "item" : "items"}
          </h2>
          <Link className="text-link text-link--small" href="/shop">
            Add more
          </Link>
        </div>

        {cart.lines.map((line) => (
          <article className="cart-line" key={line.product.id}>
            <Link className="cart-line__media" href={`/products/${line.product.slug}`} tabIndex={-1} aria-hidden="true">
              <img src={line.product.image} alt="" width="200" height="200" />
            </Link>
            <div className="cart-line__info">
              <h3>
                <Link href={`/products/${line.product.slug}`}>{line.product.name}</Link>
              </h3>
              <p className="cart-line__meta">
                {line.product.farmer} · {line.product.unit}
              </p>
              <div className="cart-line__controls">
                <QuantityStepper
                  value={line.quantity}
                  min={1}
                  max={Math.min(line.product.stock, 24)}
                  size="sm"
                  label={`Quantity of ${line.product.name}`}
                  onChange={(value) => cart.setQuantity(line.product.id, value)}
                />
                <button
                  className="cart-line__remove"
                  type="button"
                  onClick={() => cart.remove(line.product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
            <p className="cart-line__price">
              {formatMoney(line.product.priceCents * line.quantity, line.product.currency)}
            </p>
          </article>
        ))}

        <Link className="cart-lines__continue" href="/shop">
          <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
          Keep shopping
        </Link>
      </div>

      <aside className="cart-summary" aria-label="Order summary">
        <div className="cart-summary__card">
          <h2>Summary</h2>

          <div className="cart-progress">
            <p>
              {cart.amountToFreeShippingCents === 0
                ? "Free delivery unlocked."
                : `Add ${formatMoney(cart.amountToFreeShippingCents, cart.currency)} for free delivery.`}
            </p>
            <div
              className="fc-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                cart.freeShippingThresholdCents > 0
                  ? Math.min(100, Math.round((cart.subtotalCents / cart.freeShippingThresholdCents) * 100))
                  : 100
              }
              aria-label="Progress towards free delivery"
            >
              <span
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((cart.subtotalCents / cart.freeShippingThresholdCents) * 100),
                  )}%`,
                }}
              />
            </div>
          </div>

          <dl className="cart-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(cart.subtotalCents, cart.currency)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{delivery === 0 ? "Free" : formatMoney(delivery, cart.currency)}</dd>
            </div>
            <div className="cart-totals__total">
              <dt>Total</dt>
              <dd>{formatMoney(total, cart.currency)}</dd>
            </div>
          </dl>

          <Link className="fc-btn fc-btn--lg fc-btn--block" href="/checkout">
            Checkout <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
          </Link>

          <p className="cart-summary__note">
            Taxes included. Delivery is calculated by postcode at checkout. No account needed.
          </p>
        </div>
      </aside>
    </div>
  );
}

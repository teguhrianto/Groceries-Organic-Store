"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, icon } from "@freshcery/core";
import { useCart } from "@freshcery/react";

const DELIVERY_FEE = 590;
const slots = [
  { id: "morning", label: "Tomorrow, 8am – 12pm" },
  { id: "afternoon", label: "Tomorrow, 12pm – 4pm" },
  { id: "evening", label: "Tomorrow, 4pm – 8pm" },
];

interface Confirmation {
  orderNumber: string;
  name: string;
  total: number;
}

export function CheckoutView() {
  const cart = useCart();
  const [mounted, setMounted] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="skeleton skeleton--panel" aria-busy="true" aria-label="Loading checkout" />;
  }

  if (confirmation) {
    return (
      <div className="order-confirmation">
        <span className="order-confirmation__icon" dangerouslySetInnerHTML={{ __html: icon("check", 30) }} />
        <p className="fc-eyebrow">Order confirmed</p>
        <h2>Thank you, {confirmation.name.split(" ")[0]}.</h2>
        <p>
          Your order <strong>{confirmation.orderNumber}</strong> is with the growers. We will email
          you the moment it leaves the farm.
        </p>
        <dl>
          <div>
            <dt>Total paid</dt>
            <dd>{formatMoney(confirmation.total, "USD")}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>Tomorrow, 8am – 12pm</dd>
          </div>
        </dl>
        <div className="order-confirmation__actions">
          <Link className="fc-btn" href="/shop">
            Keep shopping
          </Link>
          <Link className="fc-btn fc-btn--outline" href="/">
            Back home
          </Link>
        </div>
        <p className="order-confirmation__demo">
          This is a demo checkout. No payment was taken and no real order was placed.
        </p>
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="empty-state empty-state--large">
        <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("basket", 30) }} />
        <h2>There is nothing to check out yet.</h2>
        <p>Fill your basket with something good first.</p>
        <Link className="fc-btn" href="/shop">
          Browse the harvest
        </Link>
      </div>
    );
  }

  const delivery = cart.amountToFreeShippingCents === 0 ? 0 : DELIVERY_FEE;
  const total = cart.subtotalCents + delivery;

  return (
    <form
      className="checkout-layout"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setConfirmation({
          orderNumber: `FR-${Date.now().toString(36).toUpperCase()}`,
          name: String(form.get("name") || "friend"),
          total,
        });
        cart.clear();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      <div className="checkout-form">
        <section className="checkout-section">
          <div className="checkout-section__head">
            <span>01</span>
            <h2>Contact</h2>
          </div>
          <div className="form-grid">
            <label className="fc-field">
              <span className="fc-label">Full name</span>
              <input className="fc-input" name="name" autoComplete="name" required />
            </label>
            <label className="fc-field">
              <span className="fc-label">Email</span>
              <input className="fc-input" name="email" type="email" autoComplete="email" required />
            </label>
          </div>
        </section>

        <section className="checkout-section">
          <div className="checkout-section__head">
            <span>02</span>
            <h2>Delivery address</h2>
          </div>
          <div className="form-grid">
            <label className="fc-field form-grid__wide">
              <span className="fc-label">Street address</span>
              <input className="fc-input" name="address" autoComplete="street-address" required />
            </label>
            <label className="fc-field">
              <span className="fc-label">City</span>
              <input className="fc-input" name="city" autoComplete="address-level2" required />
            </label>
            <label className="fc-field">
              <span className="fc-label">Postcode</span>
              <input className="fc-input" name="postcode" autoComplete="postal-code" required />
            </label>
            <label className="fc-field form-grid__wide">
              <span className="fc-label">Delivery notes (optional)</span>
              <textarea
                className="fc-textarea"
                name="notes"
                rows={3}
                placeholder="Gate code, leave with a neighbour, the dog is friendly…"
              />
            </label>
          </div>
        </section>

        <section className="checkout-section">
          <div className="checkout-section__head">
            <span>03</span>
            <h2>Delivery window</h2>
          </div>
          <div className="choice-grid">
            {slots.map((slot, index) => (
              <label className="choice-card" key={slot.id}>
                <input type="radio" name="slot" value={slot.id} defaultChecked={index === 0} />
                <span>{slot.label}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="checkout-section">
          <div className="checkout-section__head">
            <span>04</span>
            <h2>Payment</h2>
          </div>
          <div className="choice-grid choice-grid--two">
            <label className="choice-card">
              <input type="radio" name="payment" value="card" defaultChecked />
              <span>
                <strong>Card</strong>
                <small>Demo only — no card details are collected.</small>
              </span>
            </label>
            <label className="choice-card">
              <input type="radio" name="payment" value="cash" />
              <span>
                <strong>Pay on delivery</strong>
                <small>Cash or card at the door.</small>
              </span>
            </label>
          </div>
        </section>
      </div>

      <aside className="checkout-summary" aria-label="Order summary">
        <div className="checkout-summary__card">
          <h2>Your order</h2>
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

          <button className="fc-btn fc-btn--lg fc-btn--block" type="submit">
            Place order <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
          </button>
          <p className="checkout-summary__note">
            Demo checkout. No payment is taken and no data leaves this browser.
          </p>
        </div>
      </aside>
    </form>
  );
}

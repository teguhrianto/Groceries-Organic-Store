"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, icon, showToast, type Order } from "@freshcery/core";
import { useCart } from "@freshcery/react";
import { useAccount } from "./AccountProvider";
import { commerce } from "../../lib/commerce";

const DELIVERY_FEE = 590;
const slots = [
  { id: "morning", label: "Tomorrow, 8am – 12pm" },
  { id: "afternoon", label: "Tomorrow, 12pm – 4pm" },
  { id: "evening", label: "Tomorrow, 4pm – 8pm" },
];

interface Confirmation {
  order: Order;
  name: string;
}

export function CheckoutView() {
  const cart = useCart();
  const { user, status: accountStatus, recordOrder } = useAccount();
  const [mounted, setMounted] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  if (!mounted || accountStatus === "loading") {
    return <div className="skeleton skeleton--panel" aria-busy="true" aria-label="Loading checkout" />;
  }

  if (confirmation) {
    return (
      <div className="order-confirmation">
        <span className="order-confirmation__icon" dangerouslySetInnerHTML={{ __html: icon("check", 30) }} />
        <p className="fc-eyebrow">Order confirmed</p>
        <h2>Thank you, {confirmation.name.split(" ")[0] || "friend"}.</h2>
        <p>
          Your order <strong>{confirmation.order.number}</strong> is with the growers. We will email
          you the moment it leaves the farm.
        </p>
        <dl>
          <div>
            <dt>Total paid</dt>
            <dd>{formatMoney(confirmation.order.totalCents, confirmation.order.currency)}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>{confirmation.order.deliveryWindow.label}</dd>
          </div>
          {confirmation.order.tracking ? (
            <div>
              <dt>Tracking</dt>
              <dd>{confirmation.order.tracking.number}</dd>
            </div>
          ) : null}
        </dl>
        <div className="order-confirmation__actions">
          {user ? (
            <Link className="fc-btn" href={`/account/orders/${confirmation.order.id}`}>
              Track this order
            </Link>
          ) : null}
          <Link className="fc-btn" href="/shop">
            Keep shopping
          </Link>
          <Link className="fc-btn fc-btn--outline" href="/">
            Back home
          </Link>
        </div>
        {!user ? (
          <p className="order-confirmation__demo">
            Want live tracking? <Link href="/register">Create an account</Link> before your next
            order — this guest order will not be added to an account.
          </p>
        ) : null}
        <p className="order-confirmation__demo">
          Demo checkout. No payment was taken. The order was created by the local REST adapter at
          <code> /api/orders</code>.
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
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting) return;
        setError(null);
        const form = new FormData(event.currentTarget);
        const name = String(form.get("name") ?? "").trim();
        const email = String(form.get("email") ?? "").trim();
        const phone = String(form.get("phone") ?? "").trim();
        const address = String(form.get("address") ?? "").trim();
        const city = String(form.get("city") ?? "").trim();
        const postcode = String(form.get("postcode") ?? "").trim();
        const notes = String(form.get("notes") ?? "").trim();
        const slot = String(form.get("slot") ?? "morning");
        const payment = String(form.get("payment") ?? "card");

        setSubmitting(true);
        try {
          const order = await commerce.createOrder({
            items: cart.lines.map((line) => ({
              productId: line.product.id,
              quantity: line.quantity,
            })),
            customer: { name, email, phone: phone || undefined },
            shippingAddress: {
              line1: address,
              city,
              postcode,
              country: "United Kingdom",
            },
            deliveryWindowId: slot,
            paymentMethod: payment,
            notes: notes || undefined,
            currency: cart.currency,
          });

          if (user) recordOrder(order);
          setConfirmation({ order, name });
          cart.clear();
          showToast(`Order ${order.number} is confirmed.`);
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (caught) {
          const message =
            caught instanceof Error
              ? caught.message
              : "We could not place the order. Please try again.";
          setError(message);
          showToast(message, { tone: "error" });
        } finally {
          setSubmitting(false);
        }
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
              <input
                className="fc-input"
                name="name"
                autoComplete="name"
                required
                defaultValue={user?.name ?? ""}
              />
            </label>
            <label className="fc-field">
              <span className="fc-label">Email</span>
              <input
                className="fc-input"
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={user?.email ?? ""}
              />
            </label>
            <label className="fc-field form-grid__wide">
              <span className="fc-label">Phone (optional, for the driver)</span>
              <input
                className="fc-input"
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={user?.phone ?? ""}
              />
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
              <input
                className="fc-input"
                name="address"
                autoComplete="street-address"
                required
                defaultValue={user?.address.line1 ?? ""}
              />
            </label>
            <label className="fc-field">
              <span className="fc-label">City</span>
              <input
                className="fc-input"
                name="city"
                autoComplete="address-level2"
                required
                defaultValue={user?.address.city ?? ""}
              />
            </label>
            <label className="fc-field">
              <span className="fc-label">Postcode</span>
              <input
                className="fc-input"
                name="postcode"
                autoComplete="postal-code"
                required
                defaultValue={user?.address.postcode ?? ""}
              />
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

          {error ? (
            <p className="checkout-error" role="alert">
              {error}
            </p>
          ) : null}

          <button
            className={`fc-btn fc-btn--lg fc-btn--block${submitting ? " is-loading" : ""}`}
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <>
                <span className="fc-spinner" aria-hidden="true" />
                Placing order…
              </>
            ) : (
              <>
                Place order <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
              </>
            )}
          </button>
          <p className="checkout-summary__note">
            Demo checkout via the generic REST adapter. No payment is taken and no data leaves this
            demo backend.
          </p>
          {!user ? (
            <p className="checkout-summary__note">
              <Link href="/login?next=/checkout">Sign in</Link> to save this order and track it.
            </p>
          ) : null}
        </div>
      </aside>
    </form>
  );
}

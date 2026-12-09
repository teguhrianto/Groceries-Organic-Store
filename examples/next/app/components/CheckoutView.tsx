"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, icon, showToast, supports, type Order } from "@freshcery/core";
import { Button, Field, Input, Textarea, useCart } from "@freshcery/react";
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
  const [summary, setSummary] = useState({
    address: "",
    city: "",
    postcode: "",
    slot: "morning",
    payment: "card",
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!confirmation) return;
    document.title = `Order ${confirmation.order.number} confirmed · Freshcery`;
  }, [confirmation]);

  useEffect(() => {
    if (!user) return;
    setSummary((current) => ({
      ...current,
      address: current.address || user.address.line1,
      city: current.city || user.address.city,
      postcode: current.postcode || user.address.postcode,
    }));
  }, [user]);

  if (!mounted || accountStatus === "loading") {
    return (
      <section className="checkout-page">
        <div className="fc-container">
          <div className="skeleton skeleton--panel" aria-busy="true" aria-label="Loading checkout" />
        </div>
      </section>
    );
  }

  if (confirmation) {
    const { order, name } = confirmation;
    const paymentLabel = order.paymentMethod === "cash" ? "Pay on delivery" : "Card (demo)";
    const totalLabel = order.paymentMethod === "cash" ? "Due on delivery" : "Total";
    const address = order.shippingAddress;

    return (
      <>
        <section className="confirmation-hero">
          <div className="fc-container">
            <p className="fc-eyebrow">Order confirmed</p>
            <h1>Thank you, {name.split(" ")[0] || "friend"}.</h1>
            <p>
              Order <strong>{order.number}</strong> is with the growers. We will let you know when it
              leaves the farm.
            </p>
          </div>
        </section>

        <section className="checkout-page">
          <div className="fc-container">
            <article className="order-confirmation order-confirmation--receipt">
              <div className="order-receipt__grid">
                <div>
                  <span>Delivering to</span>
                  <strong>
                    {address.line1}
                    {address.line2 ? <><br />{address.line2}</> : null}
                    <br />{address.city} {address.postcode}
                  </strong>
                </div>
                <div>
                  <span>Delivery</span>
                  <strong>{order.deliveryWindow.label}</strong>
                </div>
                <div>
                  <span>Payment</span>
                  <strong>{paymentLabel}</strong>
                </div>
                <div>
                  <span>{totalLabel}</span>
                  <strong>{formatMoney(order.totalCents, order.currency)}</strong>
                </div>
              </div>

              <div className="order-receipt__items">
                {order.items.map((item) => (
                  <div className="order-receipt__item" key={item.productId}>
                    <img src={item.image} alt="" width="64" height="64" />
                    <div>
                      <strong>{item.quantity} × {item.name}</strong>
                      <span>{formatMoney(item.unitPriceCents, order.currency)} each</span>
                    </div>
                    <b>{formatMoney(item.lineTotalCents, order.currency)}</b>
                  </div>
                ))}
              </div>

              <div className="order-receipt__totals">
                <div><span>Subtotal</span><strong>{formatMoney(order.subtotalCents, order.currency)}</strong></div>
                <div><span>Delivery</span><strong>{formatMoney(order.deliveryCents, order.currency)}</strong></div>
                <div className="order-receipt__total"><span>{totalLabel}</span><strong>{formatMoney(order.totalCents, order.currency)}</strong></div>
              </div>

              <div className="order-confirmation__actions">
                {user ? (
                  <Link className="fc-btn" href={`/account/orders/${order.id}`}>
                    Track this order
                  </Link>
                ) : null}
                <Link className="fc-btn" href="/shop">Keep shopping</Link>
                <Link className="fc-btn fc-btn--outline" href="/">Back home</Link>
              </div>

              {order.tracking ? (
                <p className="order-receipt__tracking">
                  Tracking <strong>{order.tracking.number}</strong> · {order.tracking.carrier}
                </p>
              ) : null}
              {!user ? (
                <p className="order-confirmation__demo">
                  Want live tracking? <Link href="/register">Create an account</Link> before your next
                  order; this guest order is not added to an account.
                </p>
              ) : null}
              <p className="order-confirmation__demo">
                Demo checkout. No payment was taken. Created by the local REST adapter at
                <code> /api/orders</code>.
              </p>
            </article>
          </div>
        </section>
      </>
    );
  }

  if (cart.lines.length === 0) {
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
            <div className="empty-state empty-state--large">
              <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("basket", 30) }} />
              <h2>There is nothing to check out yet.</h2>
              <p>Fill your basket with something good first.</p>
              <Link className="fc-btn" href="/shop">Browse the harvest</Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const delivery = cart.amountToFreeShippingCents === 0 ? 0 : DELIVERY_FEE;
  const total = cart.subtotalCents + delivery;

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
          <form
            className="checkout-layout"
            onInput={(event) => {
              const data = new FormData(event.currentTarget);
              setSummary({
                address: String(data.get("address") ?? ""),
                city: String(data.get("city") ?? ""),
                postcode: String(data.get("postcode") ?? ""),
                slot: String(data.get("slot") ?? "morning"),
                payment: String(data.get("payment") ?? "card"),
              });
            }}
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
          if (!supports(commerce, "orders")) {
            throw new Error("This storefront does not create orders.");
          }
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
            <Field label={<>Full name <span className="field-required">Required</span></>}>
              <Input name="name" autoComplete="name" required defaultValue={user?.name ?? ""} />
            </Field>
            <Field label={<>Email <span className="field-required">Required</span></>}>
              <Input
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={user?.email ?? ""}
              />
            </Field>
            <Field label="Phone (optional, for the driver)" className="form-grid__wide">
              <Input name="phone" type="tel" autoComplete="tel" defaultValue={user?.phone ?? ""} />
            </Field>
          </div>
        </section>

        <section className="checkout-section">
          <div className="checkout-section__head">
            <span>02</span>
            <h2>Delivery address</h2>
          </div>
          <div className="form-grid">
            <Field label={<>Street address <span className="field-required">Required</span></>} className="form-grid__wide">
              <Input
                name="address"
                autoComplete="street-address"
                required
                defaultValue={user?.address.line1 ?? ""}
              />
            </Field>
            <Field label={<>City <span className="field-required">Required</span></>}>
              <Input
                name="city"
                autoComplete="address-level2"
                required
                defaultValue={user?.address.city ?? ""}
              />
            </Field>
            <Field label={<>Postcode <span className="field-required">Required</span></>}>
              <Input
                name="postcode"
                autoComplete="postal-code"
                required
                defaultValue={user?.address.postcode ?? ""}
              />
            </Field>
            <Field label="Delivery notes (optional)" className="form-grid__wide">
              <Textarea
                name="notes"
                rows={3}
                placeholder="Gate code, leave with a neighbour, the dog is friendly…"
              />
            </Field>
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

          {cart.amountToFreeShippingCents > 0 ? (
            <div className="checkout-delivery">
              <p>
                Add {formatMoney(cart.amountToFreeShippingCents, cart.currency)} for free delivery
              </p>
              <div className="checkout-delivery__track" aria-hidden="true">
                <span
                  style={{
                    width: `${Math.round(
                      ((cart.freeShippingThresholdCents - cart.amountToFreeShippingCents) /
                        cart.freeShippingThresholdCents) *
                        100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="checkout-delivery checkout-delivery--free">Free delivery unlocked.</p>
          )}

          <div className="checkout-summary__memory">
            <div>
              <span>Delivering to</span>
              <strong>
                {summary.address
                  ? `${summary.address}${summary.city ? `, ${summary.city}` : ""} ${summary.postcode}`.trim()
                  : "Add a delivery address"}
              </strong>
            </div>
            <div>
              <span>Window</span>
              <strong>{slots.find((slot) => slot.id === summary.slot)?.label ?? "Tomorrow, 8am – 12pm"}</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>{summary.payment === "cash" ? "Pay on delivery" : "Card (demo)"}</strong>
            </div>
          </div>

          {error ? (
            <p className="checkout-error" role="alert">
              {error}
            </p>
          ) : null}

          <Button
            className="fc-btn--lg fc-btn--block"
            type="submit"
            loading={submitting}
            loadingLabel="Placing order…"
          >
            Place order <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
          </Button>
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
        </div>
      </section>
    </>
  );
}

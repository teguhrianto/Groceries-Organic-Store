"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMoney, getProductById, icon } from "@freshcery/core";
import { useCart } from "@freshcery/react";
import { useAccount } from "./AccountProvider";
import { OrderStatusBadge } from "./OrderStatus";
import {
  formatAddress,
  formatOrderDate,
  formatOrderDateTime,
  type StoredOrder,
} from "../../lib/account";
import type { TrackingStop } from "@freshcery/core";

function statusCopy(order: StoredOrder): { eyebrow: string; title: string } {
  switch (order.status) {
    case "confirmed":
      return {
        eyebrow: "Order confirmed",
        title: "The growers have your list.",
      };
    case "packed":
      return {
        eyebrow: "Packed at the farm",
        title: "Your crate is ready to leave.",
      };
    case "out-for-delivery":
      return {
        eyebrow: "Out for delivery",
        title: "It is on the van.",
      };
    case "delivered":
      return {
        eyebrow: "Delivered",
        title: "Enjoy the good stuff.",
      };
    default:
      return { eyebrow: "Order cancelled", title: "This order was cancelled." };
  }
}

function TrackingRoute({
  stops,
  progress,
}: {
  stops: TrackingStop[];
  progress: number;
}) {
  return (
    <div className="tracking-route">
      <div className="tracking-route__rail" aria-hidden="true">
        <span style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
      </div>
      <span
        className="tracking-route__truck"
        style={{ left: `${Math.min(96, Math.max(2, progress))}%` }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: icon("truck", 18) }}
      />
      <ol className="tracking-route__stops">
        {stops.map((stop) => (
          <li className={`tracking-route__stop is-${stop.status}`} key={stop.id}>
            <span className="tracking-route__dot" aria-hidden="true" />
            <span className="tracking-route__label">{stop.label}</span>
            {stop.at ? <time dateTime={stop.at}>{formatOrderDateTime(stop.at)}</time> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function OrderDetailView({ id }: { id: string }) {
  const { orders } = useAccount();
  const cart = useCart();
  const router = useRouter();
  const [reordered, setReordered] = useState(false);
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("search", 28) }} />
        <h2>We cannot find that order.</h2>
        <p>It may belong to another account, or this browser&apos;s demo data was reset.</p>
        <div className="account-gate__actions">
          <Link className="fc-btn" href="/account/orders">
            Back to orders
          </Link>
          <Link className="fc-btn fc-btn--outline" href="/shop">
            Shop the harvest
          </Link>
        </div>
      </div>
    );
  }

  const copy = statusCopy(order);
  const progress = order.tracking?.progress ?? (order.status === "delivered" ? 100 : 10);
  const active = ["confirmed", "packed", "out-for-delivery"].includes(order.status);

  function reorder() {
    if (!order) return;
    let added = 0;
    for (const item of order.items) {
      const product = getProductById(item.productId);
      if (product) {
        cart.add(product, item.quantity);
        added += 1;
      }
    }
    if (added) {
      setReordered(true);
      router.push("/cart");
    }
  }

  return (
    <div className="order-detail">
      <div className="order-detail__top">
        <Link className="text-link text-link--small" href="/account/orders">
          <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 14) }} />
          All orders
        </Link>
        <div className="order-detail__actions">
          <button className="fc-btn fc-btn--outline fc-btn--sm" type="button" onClick={reorder}>
            <span dangerouslySetInnerHTML={{ __html: icon("basket", 15) }} />
            {reordered ? "Added to basket" : "Buy again"}
          </button>
          <a className="fc-btn fc-btn--sm" href="mailto:hello@freshcery.example?subject=Order%20help">
            Get help
          </a>
        </div>
      </div>

      <header className="order-detail__header">
        <div>
          <p className="fc-eyebrow">{copy.eyebrow}</p>
          <h2>{order.number}</h2>
          <p>
            Placed {formatOrderDate(order.createdAt)} · {order.items.length}{" "}
            {order.items.length === 1 ? "item" : "items"} ·{" "}
            {formatMoney(order.totalCents, order.currency)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <article className="tracking-card">
        <div className="tracking-card__head">
          <div>
            <p className="fc-eyebrow">{active ? "Live tracking" : "Delivery record"}</p>
            <h3>{copy.title}</h3>
            <p>
              {active
                ? `Estimated arrival ${order.estimatedDeliveryAt ? formatOrderDateTime(order.estimatedDeliveryAt) : "today"}`
                : order.deliveredAt
                  ? `Delivered ${formatOrderDateTime(order.deliveredAt)}`
                  : "This delivery is complete."}
            </p>
          </div>
          <div className="tracking-card__eta">
            <span>{active ? "ETA" : "Status"}</span>
            <strong>
              {active
                ? order.deliveryWindow.label.replace("Today, ", "").replace("Tomorrow, ", "")
                : "Delivered"}
            </strong>
          </div>
        </div>

        {order.tracking ? (
          <>
            <TrackingRoute stops={order.tracking.stops} progress={progress} />
            <div className="tracking-card__meta">
              <div>
                <span>Driver</span>
                <strong>{order.tracking.driverName ?? "Assigned on the day"}</strong>
                <small>{order.tracking.driverVehicle ?? "Freshcery fleet"}</small>
              </div>
              <div>
                <span>Tracking number</span>
                <strong>{order.tracking.number}</strong>
                <small>{order.tracking.carrier}</small>
              </div>
              <div>
                <span>Delivery window</span>
                <strong>{order.deliveryWindow.label}</strong>
                <small>{formatAddress(order.shippingAddress)}</small>
              </div>
            </div>
          </>
        ) : null}
      </article>

      <div className="order-detail__grid">
        <section className="detail-card">
          <div className="detail-card__head">
            <h3>In this crate</h3>
            <span>{order.items.reduce((count, item) => count + item.quantity, 0)} items</span>
          </div>
          <div className="order-items">
            {order.items.map((item) => (
              <div className="order-item" key={item.productId}>
                <Link className="order-item__media" href={`/products/${item.slug}`} tabIndex={-1} aria-hidden="true">
                  <img src={item.image} alt="" width="120" height="120" />
                </Link>
                <div className="order-item__info">
                  <Link href={`/products/${item.slug}`}>{item.name}</Link>
                  <span>
                    {item.quantity} × {formatMoney(item.unitPriceCents, order.currency)} · {item.unit}
                  </span>
                </div>
                <strong>{formatMoney(item.lineTotalCents, order.currency)}</strong>
              </div>
            ))}
          </div>
          <dl className="cart-totals order-detail__totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(order.subtotalCents, order.currency)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{order.deliveryCents === 0 ? "Free" : formatMoney(order.deliveryCents, order.currency)}</dd>
            </div>
            <div className="cart-totals__total">
              <dt>Total</dt>
              <dd>{formatMoney(order.totalCents, order.currency)}</dd>
            </div>
          </dl>
        </section>

        <div className="order-detail__aside">
          <section className="detail-card">
            <div className="detail-card__head">
              <h3>Delivery</h3>
            </div>
            <dl className="detail-list">
              <div>
                <dt>Address</dt>
                <dd>{formatAddress(order.shippingAddress)}</dd>
              </div>
              <div>
                <dt>Window</dt>
                <dd>{order.deliveryWindow.label}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{order.paymentMethod === "cash" ? "Cash on delivery" : "Card ending 4242"}</dd>
              </div>
              {order.notes ? (
                <div>
                  <dt>Your note</dt>
                  <dd>{order.notes}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="detail-card">
            <div className="detail-card__head">
              <h3>Timeline</h3>
            </div>
            <ol className="order-events">
              {order.events
                .slice()
                .reverse()
                .map((event) => (
                  <li key={`${event.status}-${event.at}`}>
                    <span aria-hidden="true" />
                    <div>
                      <strong>{event.label}</strong>
                      {event.note ? <p>{event.note}</p> : null}
                      <time dateTime={event.at}>{formatOrderDateTime(event.at)}</time>
                    </div>
                  </li>
                ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

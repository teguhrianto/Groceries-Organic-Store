"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatMoney, icon } from "@freshcery/core";
import { useAccount } from "./AccountProvider";
import { OrderStatusBadge } from "./OrderStatus";
import { formatOrderDate } from "../../lib/account";

type Filter = "all" | "active" | "delivered";

export function OrdersView() {
  const { orders } = useAccount();
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(
    () => ({
      all: orders.length,
      active: orders.filter((order) =>
        ["confirmed", "packed", "out-for-delivery"].includes(order.status),
      ).length,
      delivered: orders.filter((order) => order.status === "delivered").length,
    }),
    [orders],
  );

  const visible = orders.filter((order) => {
    if (filter === "all") return true;
    if (filter === "delivered") return order.status === "delivered";
    return ["confirmed", "packed", "out-for-delivery"].includes(order.status);
  });

  return (
    <div className="orders-view">
      <div className="orders-toolbar">
        <div className="orders-filters" role="group" aria-label="Filter orders">
          {(["all", "active", "delivered"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`fc-chip${filter === item ? " is-active" : ""}`}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item === "all" ? "All" : item === "active" ? "In transit" : "Delivered"}
              <span className="orders-filter-count">{counts[item]}</span>
            </button>
          ))}
        </div>
        <Link className="text-link text-link--small" href="/shop">
          Shop again <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 15) }} />
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("basket", 28) }} />
          <h2>No orders in this view.</h2>
          <p>
            {filter === "all"
              ? "Your first crate is waiting to be picked."
              : "Try another filter, or go and find something good."}
          </p>
          <Link className="fc-btn" href="/shop">
            Browse the harvest
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {visible.map((order) => {
            const active = ["confirmed", "packed", "out-for-delivery"].includes(order.status);
            return (
              <article className="order-card" key={order.id}>
                <header className="order-card__head">
                  <div>
                    <p className="order-card__eyebrow">Order {order.number}</p>
                    <h2>
                      {formatOrderDate(order.createdAt)} · {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </h2>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </header>

                <div className="order-card__body">
                  <div className="order-card__items">
                    <div className="order-card__images">
                      {order.items.slice(0, 4).map((item) => (
                        <img key={item.productId} src={item.image} alt="" width="80" height="80" />
                      ))}
                    </div>
                    <p>
                      {order.items
                        .slice(0, 3)
                        .map((item) => `${item.quantity}× ${item.name}`)
                        .join(", ")}
                      {order.items.length > 3 ? ` +${order.items.length - 3} more` : ""}
                    </p>
                  </div>

                  {active && order.tracking ? (
                    <div className="order-card__tracking">
                      <div className="order-card__tracking-label">
                        <span>{order.deliveryWindow.label}</span>
                        <strong>{order.tracking.progress}%</strong>
                      </div>
                      <div className="fc-progress">
                        <span style={{ width: `${order.tracking.progress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="order-card__delivered">
                      <span dangerouslySetInnerHTML={{ __html: icon("check", 15) }} />
                      Delivered {order.deliveredAt ? formatOrderDate(order.deliveredAt) : ""}
                    </div>
                  )}

                  <div className="order-card__price">
                    <span>Total</span>
                    <strong>{formatMoney(order.totalCents, order.currency)}</strong>
                  </div>
                </div>

                <footer className="order-card__foot">
                  <span>
                    {order.items.reduce((count, item) => count + item.quantity, 0)} items ·{" "}
                    {order.paymentMethod === "cash" ? "Pay on delivery" : "Card"}
                  </span>
                  <Link className="fc-btn fc-btn--sm" href={`/account/orders/${order.id}`}>
                    {active ? "Track order" : "View details"}{" "}
                    <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 15) }} />
                  </Link>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

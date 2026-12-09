"use client";

import Link from "next/link";
import { formatMoney, getFeaturedProducts, icon, supports } from "@freshcery/core";
import { ProductCard } from "@freshcery/react";
import { useAccount } from "./AccountProvider";
import { OrderStatusBadge } from "./OrderStatus";
import { formatAddress, formatOrderDate } from "../../lib/account";
import { commerce } from "../../lib/commerce";

export function DashboardView() {
  const { user, orders } = useAccount();
  if (!user) return null;

  // Hosted-checkout backends (e.g. Shopify) have no orders or tracking here, and the
  // bundled demo catalog would not match their products, so hide those sections.
  const ordersEnabled = supports(commerce, "orders");

  const activeOrder = orders.find((order) =>
    ["confirmed", "packed", "out-for-delivery"].includes(order.status),
  );
  const spent = orders.reduce((total, order) => total + order.totalCents, 0);
  const favourites = getFeaturedProducts().slice(0, 4);
  const recent = orders.slice(0, 3);
  const firstName = user.name.split(" ")[0] ?? "there";

  return (
    <div className="dashboard">
      <section className="dash-welcome">
        <p className="fc-eyebrow">Good morning, {firstName}</p>
        <h2>Here is what is growing on your account.</h2>
      </section>

      <div className="dash-stats">
{ordersEnabled ? (
<>
        <article className="dash-stat">
          <span className="dash-stat__icon" dangerouslySetInnerHTML={{ __html: icon("basket", 19) }} />
          <div>
            <span>Orders</span>
            <strong>{orders.length}</strong>
          </div>
        </article>
        <article className="dash-stat">
          <span className="dash-stat__icon" dangerouslySetInnerHTML={{ __html: icon("leaf", 19) }} />
          <div>
            <span>Lifetime spend</span>
            <strong>{formatMoney(spent, "GBP")}</strong>
          </div>
        </article>
</>
) : null}
        <article className="dash-stat">
          <span className="dash-stat__icon" dangerouslySetInnerHTML={{ __html: icon("sun", 19) }} />
          <div>
            <span>Member since</span>
            <strong>
              {new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(
                new Date(user.joinedAt),
              )}
            </strong>
          </div>
        </article>
      </div>

      <div className="dash-main">
{ordersEnabled ? (
<>
        <article className="dash-card dash-card--tracking">
          <div className="dash-card__head">
            <div>
              <p className="fc-eyebrow">Next delivery</p>
              <h3>{activeOrder ? activeOrder.deliveryWindow.label : "Nothing in transit"}</h3>
            </div>
            {activeOrder ? <OrderStatusBadge status={activeOrder.status} /> : null}
          </div>

          {activeOrder ? (
            <>
              <div className="dash-tracking">
                <div className="dash-tracking__meta">
                  <span>Order {activeOrder.number}</span>
                  <strong>
                    {activeOrder.tracking?.driverName
                      ? `${activeOrder.tracking.driverName} · ${activeOrder.tracking.driverVehicle}`
                      : "Driver assigned on the day"}
                  </strong>
                </div>
                <div className="dash-tracking__progress">
                  <span style={{ width: `${activeOrder.tracking?.progress ?? 10}%` }} />
                </div>
                <div className="dash-tracking__stops">
                  {(activeOrder.tracking?.stops ?? []).map((stop) => (
                    <span
                      key={stop.id}
                      className={`dash-stop dash-stop--${stop.status}`}
                      title={stop.label}
                    >
                      <i aria-hidden="true" />
                      {stop.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="dash-card__actions">
                <Link className="fc-btn" href={`/account/orders/${activeOrder.id}`}>
                  Track this order <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
                </Link>
                <Link className="text-link" href="/account/orders">
                  All orders
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="dash-card__empty">
                Your next crate is waiting to be picked. Browse what is peaking this week.
              </p>
              <Link className="fc-btn" href="/shop">
                Shop the harvest
              </Link>
            </>
          )}
        </article>
</>
) : null}

        <article className="dash-card">
          <div className="dash-card__head">
            <div>
              <p className="fc-eyebrow">Your details</p>
              <h3>{user.name}</h3>
            </div>
            <Link className="text-link text-link--small" href="/account/settings">
              Edit
            </Link>
          </div>
          <dl className="dash-details">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user.phone || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Delivery address</dt>
              <dd>{formatAddress(user.address)}</dd>
            </div>
          </dl>
          <div className="dash-preferences">
            <span className={user.preferences.orderUpdates ? "is-on" : undefined}>
              {user.preferences.orderUpdates ? "Order updates on" : "Order updates off"}
            </span>
            <span className={user.preferences.newsletter ? "is-on" : undefined}>
              {user.preferences.newsletter ? "Field notes on" : "Field notes off"}
            </span>
          </div>
        </article>
      </div>

{ordersEnabled ? (
<>
      <section className="dash-section">
        <div className="section-head">
          <div>
            <p className="fc-eyebrow">Recent activity</p>
            <h2 className="fc-title">Your orders</h2>
          </div>
          <Link className="text-link" href="/account/orders">
            All orders <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
          </Link>
        </div>

        {recent.length ? (
          <div className="dash-orders">
            {recent.map((order) => (
              <Link className="dash-order" href={`/account/orders/${order.id}`} key={order.id}>
                <span className="dash-order__images">
                  {order.items.slice(0, 3).map((item) => (
                    <img key={item.productId} src={item.image} alt="" width="80" height="80" />
                  ))}
                </span>
                <span className="dash-order__info">
                  <strong>{order.number}</strong>
                  <span>
                    {formatOrderDate(order.createdAt)} · {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                  </span>
                </span>
                <OrderStatusBadge status={order.status} />
                <span className="dash-order__total">{formatMoney(order.totalCents, order.currency)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="dash-empty">
            <p>No orders yet. Your first crate is one click away.</p>
            <Link className="fc-btn" href="/shop">
              Start shopping
            </Link>
          </div>
        )}
      </section>
</>
) : null}

{ordersEnabled ? (
<>
      <section className="dash-section">
        <div className="section-head">
          <div>
            <p className="fc-eyebrow">Picked for you</p>
            <h2 className="fc-title">What is good this week</h2>
          </div>
          <Link className="text-link" href="/shop">
            Shop all <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
          </Link>
        </div>
        <div className="product-grid">
          {favourites.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
</>
) : null}
    </div>
  );
}

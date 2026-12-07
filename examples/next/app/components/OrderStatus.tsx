import { orderStatusLabels, type OrderStatus } from "@freshcery/core";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`status-pill status-pill--${status}`}>
      <span className="status-pill__dot" aria-hidden="true" />
      {orderStatusLabels[status]}
    </span>
  );
}

export function OrderProgress({ value, label = "Delivery progress" }: { value: number; label?: string }) {
  return (
    <div
      className="fc-progress order-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

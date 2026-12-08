import { NextResponse } from "next/server";
import {
  getProductById,
  type CreateOrderInput,
  type Order,
  type OrderItem,
  type OrderStatus,
  type TrackingStop,
} from "@freshcery/core";
import { orderStore } from "../../../lib/order-store";

export const dynamic = "force-dynamic";

const DELIVERY_FEE_CENTS = 590;
const FREE_DELIVERY_CENTS = 6000;

const windows: Record<string, { label: string; start: string; end: string }> = {
  morning: { label: "Tomorrow, 8am – 12pm", start: "08:00", end: "12:00" },
  afternoon: { label: "Tomorrow, 12pm – 4pm", start: "12:00", end: "16:00" },
  evening: { label: "Tomorrow, 4pm – 8pm", start: "16:00", end: "20:00" },
};

function tomorrowAt(time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const [hours, minutes] = time.split(":").map(Number);
  date.setHours(hours ?? 8, minutes ?? 0, 0, 0);
  return date.toISOString();
}

function validationError(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

function buildTracking(now: string): Order["tracking"] {
  const stops: TrackingStop[] = [
    {
      id: "confirmed",
      label: "Order confirmed",
      detail: "We have your list and the growers have been notified.",
      at: now,
      status: "complete",
    },
    {
      id: "packed",
      label: "Packed at the farm",
      detail: "Harvested to order and packed in a returnable crate.",
      status: "upcoming",
    },
    {
      id: "depot",
      label: "At the Bristol depot",
      detail: "Sorted by route and chilled if needed.",
      status: "upcoming",
    },
    {
      id: "out",
      label: "Out for delivery",
      detail: "Your driver will text 20 minutes before arriving.",
      status: "upcoming",
    },
    {
      id: "delivered",
      label: "Delivered",
      detail: "Crate collected on your next order.",
      status: "upcoming",
    },
  ];

  return {
    carrier: "Freshcery own fleet",
    number: `TRK-${Date.now().toString(36).toUpperCase()}`,
    progress: 6,
    stops,
  };
}

export async function POST(request: Request) {
  let input: CreateOrderInput;
  try {
    input = (await request.json()) as CreateOrderInput;
  } catch {
    return validationError("Invalid JSON body.");
  }

  if (!input?.items?.length) return validationError("Your basket is empty.");
  if (!input.customer?.name || !input.customer?.email) {
    return validationError("A name and email are required.");
  }
  if (!input.shippingAddress?.line1 || !input.shippingAddress?.city || !input.shippingAddress?.postcode) {
    return validationError("A complete delivery address is required.");
  }

  const window = windows[input.deliveryWindowId] ?? windows.morning!;
  const items: OrderItem[] = [];
  let subtotalCents = 0;

  for (const line of input.items) {
    const product = getProductById(line.productId);
    if (!product) return validationError(`Unknown product: ${line.productId}`);
    const quantity = Math.min(Math.max(Math.floor(line.quantity), 1), product.stock);
    if (quantity < 1) return validationError(`${product.name} is out of stock.`);
    const lineTotal = product.priceCents * quantity;
    subtotalCents += lineTotal;
    items.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      unit: product.unit,
      quantity,
      unitPriceCents: product.priceCents,
      lineTotalCents: lineTotal,
    });
  }

  const deliveryCents = subtotalCents >= FREE_DELIVERY_CENTS ? 0 : DELIVERY_FEE_CENTS;
  const now = new Date();
  const createdAt = now.toISOString();
  const number = `FR-${Math.floor(100000 + Math.random() * 900000)}`;
  const id = `ord_${crypto.randomUUID()}`;
  const status: OrderStatus = "confirmed";

  const order: Order = {
    id,
    number,
    status,
    currency: input.currency ?? "GBP",
    items,
    subtotalCents,
    deliveryCents,
    totalCents: subtotalCents + deliveryCents,
    createdAt,
    updatedAt: createdAt,
    estimatedDeliveryAt: tomorrowAt(window.start),
    customer: input.customer,
    shippingAddress: input.shippingAddress,
    deliveryWindow: {
      id: input.deliveryWindowId || "morning",
      label: window.label,
      date: tomorrowAt(window.start),
      start: window.start,
      end: window.end,
    },
    paymentMethod: input.paymentMethod ?? "card",
    notes: input.notes,
    events: [
      {
        status,
        at: createdAt,
        label: "Order placed",
        note: "We sent the harvest list to your growers.",
      },
    ],
    tracking: buildTracking(createdAt),
  };

  orderStore.set(id, order);
  return NextResponse.json(order, { status: 201 });
}

export function GET() {
  return NextResponse.json(Array.from(orderStore.values()));
}

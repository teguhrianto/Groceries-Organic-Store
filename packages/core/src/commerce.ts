import type { Product } from "./types.js";

export type OrderStatus =
  | "confirmed"
  | "packed"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

export interface OrderCustomer {
  name: string;
  email: string;
  phone?: string;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country?: string;
}

export interface DeliveryWindow {
  id: string;
  label: string;
  date?: string;
  start?: string;
  end?: string;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  unit: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export type TrackingStopStatus = "complete" | "current" | "upcoming";

export interface TrackingStop {
  id: string;
  label: string;
  detail?: string;
  at?: string;
  status: TrackingStopStatus;
}

export interface OrderEvent {
  status: OrderStatus;
  at: string;
  label: string;
  note?: string;
}

export interface OrderTracking {
  carrier: string;
  number: string;
  url?: string;
  driverName?: string;
  driverVehicle?: string;
  /** 0–100, used by the tracking progress UI. */
  progress: number;
  stops: TrackingStop[];
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  currency: string;
  locale?: string;
  items: OrderItem[];
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryAt?: string;
  deliveredAt?: string;
  customer: OrderCustomer;
  shippingAddress: ShippingAddress;
  deliveryWindow: DeliveryWindow;
  paymentMethod: string;
  notes?: string;
  events: OrderEvent[];
  tracking?: OrderTracking;
}

export interface CreateOrderItem {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  items: CreateOrderItem[];
  customer: OrderCustomer;
  shippingAddress: ShippingAddress;
  deliveryWindowId: string;
  paymentMethod?: string;
  notes?: string;
  currency?: string;
}

export interface CheckoutLine {
  productId: string;
  quantity: number;
}

export interface CheckoutOptions {
  note?: string;
  attributes?: Record<string, string>;
}

export interface CheckoutSession {
  /** Redirect the browser here to complete payment. */
  url: string;
  /** Lines dropped because the product is gone or unavailable. */
  removedProductIds?: string[];
  /** Authoritative subtotal from the backend, for display before redirect. */
  subtotalCents?: number;
  currency?: string;
}

export interface CommerceCapabilities {
  /** createOrder / getOrder / listOrders are usable. */
  orders: boolean;
  /** createCheckout is usable (redirect to a hosted checkout). */
  hostedCheckout: boolean;
}

/**
 * The widest adapter shape: only `listProducts` is required. Backends that
 * cannot create or list orders (hosted-checkout platforms such as Shopify)
 * implement this, omit the order methods and set `capabilities`. Use
 * `supports()` before calling an optional method.
 */
export interface CommerceAdapterBase {
  readonly capabilities?: CommerceCapabilities;
  listProducts(): Promise<Product[]>;
  getProduct?(slug: string): Promise<Product | null>;
  createCheckout?(lines: CheckoutLine[], options?: CheckoutOptions): Promise<CheckoutSession>;
  createOrder?(input: CreateOrderInput): Promise<Order>;
  getOrder?(id: string): Promise<Order | null>;
  listOrders?(): Promise<Order[]>;
}

/**
 * The contract between the storefront and a commerce backend that owns orders.
 * Implement it with the generic REST adapter or your own API. The order
 * methods are required, exactly as before; the optional additions
 * (`capabilities`, `getProduct`, `createCheckout`) come from
 * `CommerceAdapterBase`.
 */
export interface CommerceAdapter extends CommerceAdapterBase {
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrders(): Promise<Order[]>;
}

export type OrderCapableAdapter = CommerceAdapter;

export type CheckoutCapableAdapter = CommerceAdapterBase &
  Required<Pick<CommerceAdapterBase, "createCheckout">>;

/**
 * Narrow an adapter to one that can do `feature`. An adapter without
 * `capabilities` is treated as the legacy full-order contract.
 */
export function supports(adapter: CommerceAdapterBase, feature: "orders"): adapter is CommerceAdapter;
export function supports(
  adapter: CommerceAdapterBase,
  feature: "hostedCheckout",
): adapter is CheckoutCapableAdapter;
export function supports(
  adapter: CommerceAdapterBase,
  feature: keyof CommerceCapabilities,
): boolean {
  if (feature === "orders") {
    const flagged = adapter.capabilities?.orders ?? typeof adapter.createOrder === "function";
    return (
      flagged &&
      typeof adapter.createOrder === "function" &&
      typeof adapter.getOrder === "function" &&
      typeof adapter.listOrders === "function"
    );
  }
  return (adapter.capabilities?.hostedCheckout ?? false) && typeof adapter.createCheckout === "function";
}

export interface RestCommerceOptions {
  /** e.g. "https://api.example.com" or "/api" */
  baseUrl: string;
  fetchImpl?: typeof fetch;
  headers?: Record<string, string> | (() => Record<string, string>);
  getToken?: () => string | null | Promise<string | null>;
  credentials?: RequestCredentials;
}

export class CommerceError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "CommerceError";
    this.status = status;
    this.details = details;
  }
}

function unwrap<T>(payload: unknown, key: string): T {
  if (payload && typeof payload === "object" && key in payload) {
    return (payload as Record<string, T>)[key] as T;
  }
  return payload as T;
}

/**
 * A small, dependency-free REST client. Expected endpoints:
 *
 *   GET  {baseUrl}/products        -> Product[] | { products: Product[] }
 *   GET  {baseUrl}/orders          -> Order[]   | { orders: Order[] }
 *   GET  {baseUrl}/orders/:id      -> Order     (404 -> null)
 *   POST {baseUrl}/orders          -> Order
 *
 * The adapter never trusts client-side prices: send product ids and quantities,
 * let the backend calculate totals.
 */
export type RestCommerceAdapter = OrderCapableAdapter & {
  readonly capabilities: { orders: true; hostedCheckout: false };
};

export function createRestCommerceAdapter(options: RestCommerceOptions): RestCommerceAdapter {
  const base = options.baseUrl.replace(/\/$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;
  const credentials = options.credentials ?? "same-origin";

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const extraHeaders =
      typeof options.headers === "function" ? options.headers() : options.headers;
    if (extraHeaders) {
      for (const [name, value] of Object.entries(extraHeaders)) headers.set(name, value);
    }

    const token = await options.getToken?.();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let response: Response;
    try {
      response = await fetchImpl(`${base}${path}`, {
        ...init,
        headers,
        credentials,
      });
    } catch (error) {
      throw new CommerceError(
        error instanceof Error ? error.message : "The commerce API is unreachable.",
        0,
        error,
      );
    }

    if (response.status === 404) {
      return null as T;
    }

    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && "message" in payload
          ? String((payload as Record<string, unknown>).message)
          : `Commerce API request failed (${response.status}).`;
      throw new CommerceError(message, response.status, payload);
    }

    return payload as T;
  }

  return {
    capabilities: { orders: true, hostedCheckout: false },

    async listProducts() {
      const payload = await request<unknown>("/products");
      return unwrap<Product[]>(payload, "products") ?? [];
    },

    async createOrder(input) {
      const payload = await request<unknown>("/orders", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return unwrap<Order>(payload, "order");
    },

    async getOrder(id) {
      const payload = await request<unknown>(`/orders/${encodeURIComponent(id)}`);
      return payload ? unwrap<Order>(payload, "order") : null;
    },

    async listOrders() {
      const payload = await request<unknown>("/orders");
      return unwrap<Order[]>(payload, "orders") ?? [];
    },
  };
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  confirmed: "Confirmed",
  packed: "Packed",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const orderStatusTone: Record<OrderStatus, "brand" | "accent" | "success" | "muted" | "danger"> = {
  confirmed: "brand",
  packed: "accent",
  "out-for-delivery": "accent",
  delivered: "success",
  cancelled: "danger",
};

export function isOrder(status: string): status is OrderStatus {
  return status in orderStatusLabels;
}

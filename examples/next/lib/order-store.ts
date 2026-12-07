import type { Order } from "@freshcery/core";

/**
 * Demo-only order storage for the local REST stub. In a real integration this
 * lives in your commerce backend. A global keeps route handlers and dev HMR on
 * the same map.
 */
const globalForOrders = globalThis as typeof globalThis & {
  __freshceryOrders?: Map<string, Order>;
};

globalForOrders.__freshceryOrders ??= new Map<string, Order>();

export const orderStore = globalForOrders.__freshceryOrders;

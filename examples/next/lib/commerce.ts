import { createRestCommerceAdapter } from "@freshcery/core";

/**
 * The demo has a local REST stub at /api. Point
 * NEXT_PUBLIC_COMMERCE_API_URL at a real backend to use the same adapter.
 */
export const commerce = createRestCommerceAdapter({
  baseUrl: process.env.NEXT_PUBLIC_COMMERCE_API_URL ?? "/api",
  credentials: "same-origin",
  headers: { "X-Freshcery-Client": "storefront" },
});

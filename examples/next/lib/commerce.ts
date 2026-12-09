import { createRestCommerceAdapter, type CommerceAdapterBase } from "@freshcery/core";
import { createShopifyAdapter } from "@freshcery/shopify";

/**
 * Which commerce backend the storefront talks to.
 *
 *   NEXT_PUBLIC_COMMERCE_PROVIDER=rest     (default) the local REST stub at /api,
 *                                          or NEXT_PUBLIC_COMMERCE_API_URL
 *   NEXT_PUBLIC_COMMERCE_PROVIDER=shopify  Shopify Storefront API (catalog, cart,
 *                                          hosted checkout). Needs
 *                                          NEXT_PUBLIC_SHOPIFY_DOMAIN and
 *                                          NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN.
 */
export const isShopify = process.env.NEXT_PUBLIC_COMMERCE_PROVIDER === "shopify";

function createCommerce(): CommerceAdapterBase {
  if (!isShopify) {
    return createRestCommerceAdapter({
      baseUrl: process.env.NEXT_PUBLIC_COMMERCE_API_URL ?? "/api",
      credentials: "same-origin",
      headers: { "X-Freshcery-Client": "storefront" },
    });
  }

  const domain = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN;
  const storefrontToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
  if (!domain || !storefrontToken) {
    throw new Error(
      "NEXT_PUBLIC_COMMERCE_PROVIDER=shopify requires NEXT_PUBLIC_SHOPIFY_DOMAIN and " +
        "NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN. See examples/next/.env.example.",
    );
  }

  return createShopifyAdapter({
    domain,
    storefrontToken,
    country: process.env.NEXT_PUBLIC_SHOPIFY_COUNTRY,
    language: process.env.NEXT_PUBLIC_SHOPIFY_LANGUAGE,
  });
}

export const commerce: CommerceAdapterBase = createCommerce();

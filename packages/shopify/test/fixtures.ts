import type { ShopifyProductNode, ShopifyVariantNode } from "../src/mapping.js";

export function variant(overrides: Partial<ShopifyVariantNode> = {}): ShopifyVariantNode {
  return {
    id: "gid://shopify/ProductVariant/1",
    title: "Default Title",
    availableForSale: true,
    quantityAvailable: null,
    price: { amount: "6.50", currencyCode: "GBP" },
    compareAtPrice: null,
    ...overrides,
  };
}

export function node(overrides: Partial<ShopifyProductNode> = {}): ShopifyProductNode {
  return {
    id: "gid://shopify/Product/1",
    handle: "heirloom-tomatoes",
    title: "Heirloom Tomatoes",
    description: "Deep-red and juicy.",
    vendor: "Cedar Grove Farm",
    tags: [],
    productType: "",
    availableForSale: true,
    featuredImage: { url: "https://cdn.shopify.com/t.jpg", altText: "Ripe tomatoes" },
    collections: { nodes: [] },
    variants: { nodes: [variant()] },
    ...overrides,
  };
}

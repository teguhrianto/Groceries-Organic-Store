import type { ShopifyMapping } from "./mapping.js";

const CONTEXT_VARS = "$country: CountryCode, $language: LanguageCode";
const IN_CONTEXT = "@inContext(country: $country, language: $language)";

function metafieldSelections(mapping: ShopifyMapping): string {
  const fields = mapping.metafields ?? {};
  const aliases: [string, string | undefined][] = [
    ["unit", fields.unit],
    ["rating", fields.rating],
    ["ratingCount", fields.ratingCount],
    ["notes", fields.notes],
  ];
  return aliases
    .flatMap(([alias, path]) => {
      if (!path) return [];
      const dot = path.indexOf(".");
      if (dot < 1 || dot === path.length - 1) return [];
      const namespace = JSON.stringify(path.slice(0, dot));
      const key = JSON.stringify(path.slice(dot + 1));
      return [`${alias}: metafield(namespace: ${namespace}, key: ${key}) { value }`];
    })
    .join("\n      ");
}

function productFields(mapping: ShopifyMapping, readInventory: boolean): string {
  return `id
      handle
      title
      description
      vendor
      tags
      productType
      availableForSale
      featuredImage { url altText }
      collections(first: 10) { nodes { handle } }
      variants(first: 20) {
        nodes {
          id
          title
          availableForSale
          ${readInventory ? "quantityAvailable" : ""}
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
      ${metafieldSelections(mapping)}`;
}

export function buildProductsQuery(mapping: ShopifyMapping, readInventory: boolean): string {
  return `query Products($first: Int!, $after: String, ${CONTEXT_VARS}) ${IN_CONTEXT} {
  products(first: $first, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      ${productFields(mapping, readInventory)}
    }
  }
}`;
}

export function buildProductByHandleQuery(mapping: ShopifyMapping, readInventory: boolean): string {
  return `query ProductByHandle($handle: String!, ${CONTEXT_VARS}) ${IN_CONTEXT} {
  productByHandle(handle: $handle) {
      ${productFields(mapping, readInventory)}
  }
}`;
}

export function buildVariantsQuery(readInventory: boolean): string {
  return `query Variants($ids: [ID!]!, ${CONTEXT_VARS}) ${IN_CONTEXT} {
  nodes(ids: $ids) {
    ... on ProductVariant {
      id
      availableForSale
      ${readInventory ? "quantityAvailable" : ""}
    }
  }
}`;
}

export const CART_CREATE_MUTATION = `mutation CartCreate($input: CartInput!, ${CONTEXT_VARS}) ${IN_CONTEXT} {
  cartCreate(input: $input) {
    cart {
      checkoutUrl
      cost { subtotalAmount { amount currencyCode } }
    }
    userErrors { field message }
  }
}`;

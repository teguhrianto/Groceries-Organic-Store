import type { CommerceAdapter, Product } from "@freshcery/core";
import { createStorefrontClient, type StorefrontClientOptions } from "./client.js";
import { mapProduct, type ShopifyMapping, type ShopifyProductNode } from "./mapping.js";
import { buildProductByHandleQuery, buildProductsQuery } from "./queries.js";

const PAGE_SIZE = 100;

export interface ShopifyAdapterOptions extends StorefrontClientOptions {
  mapping?: ShopifyMapping;
  /**
   * Request `quantityAvailable` for real stock. Needs the
   * `unauthenticated_read_product_inventory` scope on the token; leave off
   * otherwise or the whole query fails. Default false.
   */
  readInventory?: boolean;
  /** Stock reported for available products when inventory is not read. Default 24. */
  maxStock?: number;
  /** Upper bound on products fetched by `listProducts`. Default 500. */
  maxProducts?: number;
}

export type ShopifyCommerceAdapter = CommerceAdapter & {
  readonly capabilities: { orders: false; hostedCheckout: true };
};

interface ProductsPage {
  products: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: ShopifyProductNode[];
  };
}

export function createShopifyAdapter(options: ShopifyAdapterOptions): ShopifyCommerceAdapter {
  const client = createStorefrontClient(options);
  const mapping = options.mapping ?? {};
  const readInventory = options.readInventory ?? false;
  const maxProducts = options.maxProducts ?? 500;
  const context = { mapping, readInventory, maxStock: options.maxStock ?? 24 };

  const productsQuery = buildProductsQuery(mapping, readInventory);
  const productByHandleQuery = buildProductByHandleQuery(mapping, readInventory);

  return {
    capabilities: { orders: false, hostedCheckout: true },

    async listProducts() {
      const products: Product[] = [];
      let fetched = 0;
      let after: string | null = null;

      while (fetched < maxProducts) {
        const page: ProductsPage = await client.query<ProductsPage>(productsQuery, {
          first: Math.min(PAGE_SIZE, maxProducts - fetched),
          after,
        });
        for (const node of page.products.nodes) {
          fetched += 1;
          const product = mapProduct(node, context);
          if (product) products.push(product);
        }
        if (!page.products.pageInfo.hasNextPage || !page.products.pageInfo.endCursor) break;
        after = page.products.pageInfo.endCursor;
      }
      return products;
    },

    async getProduct(slug) {
      const data = await client.query<{ productByHandle: ShopifyProductNode | null }>(
        productByHandleQuery,
        { handle: slug },
      );
      return data.productByHandle ? mapProduct(data.productByHandle, context) : null;
    },
  };
}

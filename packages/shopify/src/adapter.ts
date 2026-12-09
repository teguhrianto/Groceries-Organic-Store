import {
  CommerceError,
  type CheckoutLine,
  type CheckoutOptions,
  type CheckoutSession,
  type CommerceAdapterBase,
  type Product,
} from "@freshcery/core";
import { createStorefrontClient, type StorefrontClientOptions } from "./client.js";
import { mapProduct, type ShopifyMapping, type ShopifyProductNode } from "./mapping.js";
import { toMinorUnits } from "./money.js";
import {
  buildProductByHandleQuery,
  buildProductsQuery,
  buildVariantsQuery,
  CART_CREATE_MUTATION,
} from "./queries.js";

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

export type ShopifyCommerceAdapter = CommerceAdapterBase &
  Required<Pick<CommerceAdapterBase, "getProduct" | "createCheckout">> & {
    readonly capabilities: { orders: false; hostedCheckout: true };
  };

interface CartCreateResult {
  cartCreate: {
    cart: {
      checkoutUrl: string;
      cost: { subtotalAmount: { amount: string; currencyCode: string } };
    } | null;
    userErrors: { field: string[] | null; message: string }[];
  };
}

interface VariantNode {
  id?: string;
  availableForSale?: boolean;
  quantityAvailable?: number | null;
}

const isVariantGid = (id: string): boolean => /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);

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
  const variantsQuery = buildVariantsQuery(readInventory);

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

    async createCheckout(
      lines: CheckoutLine[],
      checkoutOptions: CheckoutOptions = {},
    ): Promise<CheckoutSession> {
      if (lines.length === 0) throw new CommerceError("Your basket is empty.", 400);

      // Shopify rejects the whole `nodes` query on a malformed id, so ids that are not
      // variant GIDs (for example ids left in a local cart by the REST demo) are
      // dropped here and never sent.
      const validIds = lines.map((line) => line.productId).filter(isVariantGid);
      const found = new Map<string, VariantNode>();
      if (validIds.length > 0) {
        const data = await client.query<{ nodes: (VariantNode | null)[] }>(variantsQuery, {
          ids: validIds,
        });
        validIds.forEach((id, index) => {
          const node = data.nodes[index];
          if (node?.id) found.set(id, node);
        });
      }

      const removedProductIds: string[] = [];
      const cartLines: { merchandiseId: string; quantity: number }[] = [];
      for (const line of lines) {
        const variant = found.get(line.productId);
        if (!variant || variant.availableForSale === false) {
          removedProductIds.push(line.productId);
          continue;
        }
        // quantityAvailable <= 0 on an available variant means "continue selling".
        const quantity =
          readInventory &&
          typeof variant.quantityAvailable === "number" &&
          variant.quantityAvailable > 0
            ? Math.min(line.quantity, variant.quantityAvailable)
            : line.quantity;
        if (quantity < 1) {
          removedProductIds.push(line.productId);
          continue;
        }
        cartLines.push({ merchandiseId: line.productId, quantity });
      }

      if (cartLines.length === 0) {
        throw new CommerceError("None of the items in your basket are available.", 409, {
          removedProductIds,
        });
      }

      const { cartCreate } = await client.query<CartCreateResult>(CART_CREATE_MUTATION, {
        input: {
          lines: cartLines,
          ...(checkoutOptions.note ? { note: checkoutOptions.note } : {}),
          ...(checkoutOptions.attributes
            ? {
                attributes: Object.entries(checkoutOptions.attributes).map(([key, value]) => ({
                  key,
                  value,
                })),
              }
            : {}),
        },
      });

      if (cartCreate.userErrors.length > 0 || !cartCreate.cart) {
        throw new CommerceError(
          cartCreate.userErrors.map((error) => error.message).join("; ") ||
            "Shopify could not create the cart.",
          422,
          cartCreate.userErrors,
        );
      }

      const subtotal = cartCreate.cart.cost.subtotalAmount;
      return {
        url: cartCreate.cart.checkoutUrl,
        subtotalCents: toMinorUnits(subtotal.amount, subtotal.currencyCode),
        currency: subtotal.currencyCode,
        ...(removedProductIds.length > 0 ? { removedProductIds } : {}),
      };
    },
  };
}

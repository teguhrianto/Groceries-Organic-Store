import { describe, expect, it, vi } from "vitest";
import { supports } from "@freshcery/core";
import { createShopifyAdapter } from "../src/adapter.js";
import { buildProductsQuery } from "../src/queries.js";
import { node, variant } from "./fixtures.js";

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

/** A fake Storefront API serving `total` products in cursor-paged order. */
function catalogFetch(total: number, extra: Parameters<typeof node>[0][] = []) {
  const all = [
    ...Array.from({ length: total }, (_, i) => node({ id: `p${i}`, handle: `p-${i}`, variants: { nodes: [variant({ id: `v${i}` })] } })),
    ...extra.map((overrides) => node(overrides)),
  ];
  return vi.fn(async (_url: string, init?: RequestInit) => {
    const { variables } = JSON.parse(String(init?.body)) as {
      variables: { first: number; after?: string | null };
    };
    const start = variables.after ? Number(variables.after) : 0;
    const nodes = all.slice(start, start + variables.first);
    const end = start + nodes.length;
    return json({
      data: { products: { pageInfo: { hasNextPage: end < all.length, endCursor: String(end) }, nodes } },
    });
  });
}

function adapterFor(fetchImpl: ReturnType<typeof vi.fn>, options: Record<string, unknown> = {}) {
  return createShopifyAdapter({
    domain: "shop.example.com",
    storefrontToken: "t",
    fetchImpl: fetchImpl as unknown as typeof fetch,
    ...options,
  });
}

const sentVariables = (fetchImpl: ReturnType<typeof vi.fn>) =>
  fetchImpl.mock.calls.map(
    (call) => (JSON.parse(String((call as unknown as [string, RequestInit])[1].body)) as { variables: { first: number; after: string | null } }).variables,
  );

describe("createShopifyAdapter catalog", () => {
  it("listProducts pages 100 at a time following endCursor until hasNextPage is false", async () => {
    const fetchImpl = catalogFetch(250);
    const products = await adapterFor(fetchImpl).listProducts();
    expect(products).toHaveLength(250);
    const vars = sentVariables(fetchImpl);
    expect(vars.map((v) => v.first)).toEqual([100, 100, 100]);
    expect(vars.map((v) => v.after)).toEqual([null, "100", "200"]);
  });

  it("listProducts stops at maxProducts", async () => {
    const fetchImpl = catalogFetch(300);
    const products = await adapterFor(fetchImpl, { maxProducts: 150 }).listProducts();
    expect(products).toHaveLength(150);
    expect(sentVariables(fetchImpl).map((v) => v.first)).toEqual([100, 50]);
  });

  it("listProducts skips nodes with no variants", async () => {
    const fetchImpl = catalogFetch(2, [{ id: "novariant", variants: { nodes: [] } }]);
    const products = await adapterFor(fetchImpl).listProducts();
    expect(products).toHaveLength(2);
  });

  it("getProduct maps productByHandle and returns null when absent", async () => {
    const found = vi.fn(async () => json({ data: { productByHandle: node() } }));
    const adapter = adapterFor(found);
    await expect(adapter.getProduct!("heirloom-tomatoes")).resolves.toMatchObject({
      slug: "heirloom-tomatoes",
    });
    const body = JSON.parse(String((found.mock.calls[0] as unknown as [string, RequestInit])[1].body)) as {
      variables: { handle: string };
    };
    expect(body.variables.handle).toBe("heirloom-tomatoes");

    const missing = vi.fn(async () => json({ data: { productByHandle: null } }));
    await expect(adapterFor(missing).getProduct!("nope")).resolves.toBeNull();
  });

  it("capabilities are { orders: false, hostedCheckout: true }", () => {
    const adapter = adapterFor(catalogFetch(0));
    expect(adapter.capabilities).toEqual({ orders: false, hostedCheckout: true });
  });

  it("has no createOrder, getOrder or listOrders", () => {
    const adapter = adapterFor(catalogFetch(0));
    expect(adapter.createOrder).toBeUndefined();
    expect(adapter.getOrder).toBeUndefined();
    expect(adapter.listOrders).toBeUndefined();
    expect(supports(adapter, "orders")).toBe(false);
  });
});

describe("buildProductsQuery", () => {
  it("selects quantityAvailable only when readInventory is true", () => {
    expect(buildProductsQuery({}, false)).not.toContain("quantityAvailable");
    expect(buildProductsQuery({}, true)).toContain("quantityAvailable");
  });

  it("aliases each configured metafield", () => {
    const query = buildProductsQuery({ metafields: { unit: "custom.unit", rating: "reviews.rating" } }, false);
    expect(query).toContain('unit: metafield(namespace: "custom", key: "unit")');
    expect(query).toContain('rating: metafield(namespace: "reviews", key: "rating")');
    expect(query).not.toContain("ratingCount:");
  });
});

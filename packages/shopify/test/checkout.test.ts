import { describe, expect, it, vi } from "vitest";
import { CommerceError, supports } from "@freshcery/core";
import { createShopifyAdapter } from "../src/adapter.js";
import { buildVariantsQuery } from "../src/queries.js";

const gid = (n: number) => `gid://shopify/ProductVariant/${n}`;
const V1 = gid(1);
const V2 = gid(2);
const GONE = gid(999);

type VariantNode = { id: string; availableForSale: boolean; quantityAvailable?: number | null } | null;

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

interface Stub {
  variants?: Record<string, VariantNode>;
  cart?: unknown;
  userErrors?: { field: string[]; message: string }[];
}

function setup(stub: Stub = {}, options: Record<string, unknown> = {}) {
  const calls: { query: string; variables: Record<string, any> }[] = [];
  const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { query: string; variables: Record<string, any> };
    calls.push(body);
    if (body.query.includes("cartCreate")) {
      return json({
        data: {
          cartCreate: {
            cart:
              stub.userErrors && stub.userErrors.length > 0
                ? null
                : (stub.cart ?? {
                    checkoutUrl: "https://shop.example.com/cart/c/abc",
                    cost: { subtotalAmount: { amount: "12.50", currencyCode: "GBP" } },
                  }),
            userErrors: stub.userErrors ?? [],
          },
        },
      });
    }
    const ids = body.variables.ids as string[];
    const malformed = ids.find((id) => !/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id));
    if (malformed) {
      return json({ errors: [{ message: `Invalid global id '${malformed}'` }] });
    }
    return json({ data: { nodes: ids.map((id) => stub.variants?.[id] ?? null) } });
  });
  const adapter = createShopifyAdapter({
    domain: "shop.example.com",
    storefrontToken: "t",
    fetchImpl: fetchImpl as unknown as typeof fetch,
    ...options,
  });
  return { adapter, fetchImpl, calls, cartCalls: () => calls.filter((c) => c.query.includes("cartCreate")) };
}

const ok = (id: string, extra: Partial<NonNullable<VariantNode>> = {}): VariantNode => ({
  id,
  availableForSale: true,
  ...extra,
});

describe("createCheckout", () => {
  it("is exposed and supported", () => {
    const { adapter } = setup();
    expect(supports(adapter, "hostedCheckout")).toBe(true);
  });

  it("throws and makes no request for empty lines", async () => {
    const { adapter, fetchImpl } = setup();
    const error = await adapter.createCheckout!([]).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(400);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends cartCreate with merchandiseId/quantity, note and attributes as key/value pairs", async () => {
    const { adapter, cartCalls } = setup({ variants: { [V1]: ok(V1), [V2]: ok(V2) } });
    await adapter.createCheckout!(
      [
        { productId: V1, quantity: 2 },
        { productId: V2, quantity: 1 },
      ],
      { note: "Leave at the gate", attributes: { delivery_window: "morning" } },
    );
    const input = cartCalls()[0]!.variables.input;
    expect(input.lines).toEqual([
      { merchandiseId: V1, quantity: 2 },
      { merchandiseId: V2, quantity: 1 },
    ]);
    expect(input.note).toBe("Leave at the gate");
    expect(input.attributes).toEqual([{ key: "delivery_window", value: "morning" }]);
  });

  it("returns url, subtotalCents and currency", async () => {
    const { adapter } = setup({ variants: { [V1]: ok(V1) } });
    const session = await adapter.createCheckout!([{ productId: V1, quantity: 1 }]);
    expect(session).toEqual({
      url: "https://shop.example.com/cart/c/abc",
      subtotalCents: 1250,
      currency: "GBP",
    });
    expect(session.removedProductIds).toBeUndefined();
  });

  it("reports unknown and unavailable variants in removedProductIds and does not send them", async () => {
    const { adapter, cartCalls } = setup({
      variants: { [V1]: ok(V1), [V2]: { id: V2, availableForSale: false } },
    });
    const session = await adapter.createCheckout!([
      { productId: V1, quantity: 1 },
      { productId: V2, quantity: 1 },
      { productId: GONE, quantity: 1 },
    ]);
    expect(session.removedProductIds).toEqual([V2, GONE]);
    expect(cartCalls()[0]!.variables.input.lines).toEqual([{ merchandiseId: V1, quantity: 1 }]);
  });

  it('removes malformed ids such as "p-heirloom-tomatoes" without sending them to Shopify', async () => {
    const { adapter, cartCalls, calls } = setup({ variants: { [V1]: ok(V1) } });
    const session = await adapter.createCheckout!([
      { productId: "p-heirloom-tomatoes", quantity: 2 },
      { productId: V1, quantity: 1 },
    ]);
    expect(session.removedProductIds).toEqual(["p-heirloom-tomatoes"]);
    expect(cartCalls()[0]!.variables.input.lines).toEqual([{ merchandiseId: V1, quantity: 1 }]);
    expect(calls[0]!.variables.ids).toEqual([V1]);
  });

  it("throws a 409 and makes no request at all when every id is malformed", async () => {
    const { adapter, fetchImpl } = setup({ variants: {} });
    const error = await adapter
      .createCheckout!([{ productId: "p-heirloom-tomatoes", quantity: 1 }])
      .catch((e: unknown) => e);
    expect((error as CommerceError).status).toBe(409);
    expect((error as CommerceError).details).toEqual({ removedProductIds: ["p-heirloom-tomatoes"] });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("throws a 409 CommerceError and never calls cartCreate when every line is unavailable", async () => {
    const { adapter, cartCalls } = setup({ variants: {} });
    const error = await adapter
      .createCheckout!([{ productId: GONE, quantity: 1 }])
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(409);
    expect((error as CommerceError).details).toEqual({ removedProductIds: [GONE] });
    expect(cartCalls()).toHaveLength(0);
  });

  it("clamps quantity to quantityAvailable when readInventory is true", async () => {
    const { adapter, cartCalls } = setup(
      { variants: { [V1]: ok(V1, { quantityAvailable: 3 }), [V2]: { id: V2, availableForSale: false, quantityAvailable: 0 } } },
      { readInventory: true },
    );
    const session = await adapter.createCheckout!([
      { productId: V1, quantity: 10 },
      { productId: V2, quantity: 1 },
    ]);
    expect(cartCalls()[0]!.variables.input.lines).toEqual([{ merchandiseId: V1, quantity: 3 }]);
    expect(session.removedProductIds).toEqual([V2]);
  });

  it("keeps a continue-selling variant (available, quantityAvailable 0) instead of removing it", async () => {
    const { adapter, cartCalls } = setup(
      { variants: { [V1]: ok(V1, { quantityAvailable: 0 }) } },
      { readInventory: true },
    );
    const session = await adapter.createCheckout!([{ productId: V1, quantity: 4 }]);
    expect(cartCalls()[0]!.variables.input.lines).toEqual([{ merchandiseId: V1, quantity: 4 }]);
    expect(session.removedProductIds).toBeUndefined();
  });

  it("does not request quantityAvailable when readInventory is false", async () => {
    const { adapter, calls } = setup({ variants: { [V1]: ok(V1) } });
    await adapter.createCheckout!([{ productId: V1, quantity: 1 }]);
    expect(calls[0]!.query).not.toContain("quantityAvailable");
    expect(buildVariantsQuery(true)).toContain("quantityAvailable");
  });

  it("turns userErrors into a 422 CommerceError", async () => {
    const userErrors = [
      { field: ["lines", "0"], message: "Not enough stock" },
      { field: ["note"], message: "Note too long" },
    ];
    const { adapter } = setup({ variants: { [V1]: ok(V1) }, userErrors });
    const error = await adapter.createCheckout!([{ productId: V1, quantity: 1 }]).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(422);
    expect((error as CommerceError).message).toBe("Not enough stock; Note too long");
    expect((error as CommerceError).details).toEqual(userErrors);
  });
});

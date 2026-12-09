import { describe, expect, it, vi } from "vitest";
import {
  CommerceError,
  createRestCommerceAdapter,
  isOrder,
  orderStatusLabels,
  supports,
  type CommerceAdapter,
  type CommerceAdapterBase,
  type CreateOrderInput,
} from "../src/commerce.js";
import { products } from "../src/catalog.js";

const baseInput: CreateOrderInput = {
  items: [{ productId: products[0]!.id, quantity: 2 }],
  customer: { name: "Maya Chen", email: "maya@example.com" },
  shippingAddress: { line1: "14 Orchard Lane", city: "Bristol", postcode: "BS1 4QA" },
  deliveryWindowId: "morning",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("createRestCommerceAdapter", () => {
  it("loads products from an array response", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(products.slice(0, 2)));
    const adapter = createRestCommerceAdapter({
      baseUrl: "https://api.example.com/",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const result = await adapter.listProducts();
    expect(result).toHaveLength(2);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/products",
      expect.objectContaining({ credentials: "same-origin" }),
    );
  });

  it("unwraps { products } envelopes and sends auth headers", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ products: products.slice(0, 1) }));
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      headers: { "X-Store": "freshcery" },
      getToken: () => "token-123",
    });
    const result = await adapter.listProducts();
    expect(result).toHaveLength(1);

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer token-123");
    expect(headers.get("X-Store")).toBe("freshcery");
  });

  it("creates an order and unwraps { order }", async () => {
    const order = { id: "ord_1", number: "FR-100" } as never;
    const fetchImpl = vi.fn(async () => jsonResponse({ order }, 201));
    const adapter = createRestCommerceAdapter({
      baseUrl: "https://api.example.com",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    const result = await adapter.createOrder(baseInput);
    expect(result).toEqual(order);

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.example.com/orders");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({ deliveryWindowId: "morning" });
  });

  it("returns null for a missing order", async () => {
    const fetchImpl = vi.fn(async () => new Response("not found", { status: 404 }));
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(adapter.getOrder("missing")).resolves.toBeNull();
    expect(fetchImpl).toHaveBeenCalledWith(
      "/api/orders/missing",
      expect.objectContaining({ credentials: "same-origin" }),
    );
  });

  it("throws CommerceError with status and payload", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ message: "Out of stock" }, 409));
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(adapter.createOrder(baseInput)).rejects.toMatchObject({
      name: "CommerceError",
      status: 409,
      message: "Out of stock",
    });
    await expect(adapter.createOrder(baseInput)).rejects.toBeInstanceOf(CommerceError);
  });

  it("wraps network failures", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("offline");
    });
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(adapter.listProducts()).rejects.toMatchObject({
      name: "CommerceError",
      status: 0,
      message: "offline",
    });
  });

  it("lists orders from an array or envelope", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([{ id: "1" }]))
      .mockResolvedValueOnce(jsonResponse({ orders: [{ id: "2" }] }));
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(adapter.listOrders()).resolves.toEqual([{ id: "1" }]);
    await expect(adapter.listOrders()).resolves.toEqual([{ id: "2" }]);
  });

  it("exposes order status labels and guards", () => {
    expect(orderStatusLabels["out-for-delivery"]).toBe("Out for delivery");
    expect(isOrder("delivered")).toBe(true);
    expect(isOrder("teleported")).toBe(false);
  });
});

describe("supports", () => {
  const rest = () =>
    createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: vi.fn() as unknown as typeof fetch,
    });

  it("returns true for orders on the REST adapter and false for hostedCheckout", () => {
    const adapter = rest();
    expect(supports(adapter, "orders")).toBe(true);
    expect(supports(adapter, "hostedCheckout")).toBe(false);
  });

  it("treats an adapter without capabilities but with createOrder as orders-capable", () => {
    const adapter: CommerceAdapter = {
      listProducts: async () => [],
      createOrder: async () => {
        throw new Error("unused");
      },
      getOrder: async () => null,
      listOrders: async () => [],
    };
    expect(supports(adapter, "orders")).toBe(true);
  });

  it("returns false when the capability flag is true but the method is missing", () => {
    const adapter: CommerceAdapterBase = {
      listProducts: async () => [],
      capabilities: { orders: true, hostedCheckout: true },
    };
    expect(supports(adapter, "orders")).toBe(false);
    expect(supports(adapter, "hostedCheckout")).toBe(false);
  });

  it("returns true for hostedCheckout when flagged and createCheckout exists", () => {
    const adapter: CommerceAdapterBase = {
      listProducts: async () => [],
      capabilities: { orders: false, hostedCheckout: true },
      createCheckout: async () => ({ url: "https://example.com/checkout" }),
    };
    expect(supports(adapter, "hostedCheckout")).toBe(true);
    expect(supports(adapter, "orders")).toBe(false);
  });

  it("createRestCommerceAdapter(...).createOrder is callable without a non-null assertion", async () => {
    const adapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: vi.fn(async () => jsonResponse({ id: "o1" })) as unknown as typeof fetch,
    });
    const order = await adapter.createOrder(baseInput);
    expect(order).toEqual({ id: "o1" });
  });
});

describe("CommerceAdapter source compatibility", () => {
  it("keeps the order methods required on CommerceAdapter", async () => {
    // Existing code typed against CommerceAdapter must compile unchanged.
    const adapter: CommerceAdapter = createRestCommerceAdapter({
      baseUrl: "/api",
      fetchImpl: vi.fn(async () => jsonResponse([])) as unknown as typeof fetch,
    });
    const placeOrder = (a: CommerceAdapter) => a.createOrder(baseInput);
    expect(typeof placeOrder).toBe("function");
    await expect(adapter.listOrders()).resolves.toEqual([]);
  });

  it("lets checkout-only adapters omit the order methods via CommerceAdapterBase", () => {
    const adapter: CommerceAdapterBase = {
      listProducts: async () => [],
      capabilities: { orders: false, hostedCheckout: true },
      createCheckout: async () => ({ url: "https://example.com/c" }),
    };
    expect(supports(adapter, "hostedCheckout")).toBe(true);
  });
});

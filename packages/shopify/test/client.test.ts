import { describe, expect, it, vi } from "vitest";
import { CommerceError } from "@freshcery/core";
import { createStorefrontClient, DEFAULT_API_VERSION } from "../src/client.js";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function setup(response: () => Response | Promise<Response>, options: Record<string, unknown> = {}) {
  const fetchImpl = vi.fn(async () => response());
  const client = createStorefrontClient({
    domain: "shop.example.com",
    storefrontToken: "tok_123",
    fetchImpl: fetchImpl as unknown as typeof fetch,
    ...options,
  });
  return { client, fetchImpl };
}

function lastCall(fetchImpl: ReturnType<typeof vi.fn>) {
  const [url, init] = fetchImpl.mock.calls.at(-1) as unknown as [string, RequestInit];
  return { url, init, body: JSON.parse(String(init.body)) as Record<string, unknown> };
}

describe("createStorefrontClient", () => {
  it("posts JSON to the versioned endpoint with the token header", async () => {
    const { client, fetchImpl } = setup(() => json({ data: { ok: true } }));
    await client.query("query Q { ok }", { a: 1 });

    const { url, init, body } = lastCall(fetchImpl);
    expect(url).toBe(`https://shop.example.com/api/${DEFAULT_API_VERSION}/graphql.json`);
    expect(init.method).toBe("POST");
    const headers = new Headers(init.headers);
    expect(headers.get("X-Shopify-Storefront-Access-Token")).toBe("tok_123");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(body.query).toBe("query Q { ok }");
    expect(body.variables).toMatchObject({ a: 1 });
  });

  it("uses a custom apiVersion", async () => {
    const { client, fetchImpl } = setup(() => json({ data: {} }), { apiVersion: "2025-01" });
    await client.query("query Q { ok }");
    expect(lastCall(fetchImpl).url).toBe("https://shop.example.com/api/2025-01/graphql.json");
  });

  it('normalizes a domain given as "https://Shop.Example.com/"', async () => {
    const { client, fetchImpl } = setup(() => json({ data: {} }), {
      domain: "https://Shop.Example.com/",
    });
    await client.query("query Q { ok }");
    expect(lastCall(fetchImpl).url).toBe(
      `https://shop.example.com/api/${DEFAULT_API_VERSION}/graphql.json`,
    );
  });

  it("merges country and language into variables", async () => {
    const { client, fetchImpl } = setup(() => json({ data: {} }), {
      country: "GB",
      language: "EN",
    });
    await client.query("query Q { ok }", { first: 10 });
    expect(lastCall(fetchImpl).body.variables).toEqual({ first: 10, country: "GB", language: "EN" });
  });

  it("sends null for country and language when unset", async () => {
    const { client, fetchImpl } = setup(() => json({ data: {} }));
    await client.query("query Q { ok }");
    expect(lastCall(fetchImpl).body.variables).toEqual({ country: null, language: null });
  });

  it("returns data on success", async () => {
    const { client } = setup(() => json({ data: { shop: { name: "Fresh" } } }));
    await expect(client.query("query Q { shop }")).resolves.toEqual({ shop: { name: "Fresh" } });
  });

  it("throws CommerceError with status 0 when fetch rejects", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("offline");
    });
    const client = createStorefrontClient({
      domain: "shop.example.com",
      storefrontToken: "t",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const error = await client.query("query Q { ok }").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(0);
    expect((error as CommerceError).message).toBe("offline");
  });

  it.each([401, 429])("throws CommerceError with HTTP status %i", async (status) => {
    const { client } = setup(() => json({ errors: "nope" }, status));
    const error = await client.query("query Q { ok }").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(status);
  });

  it("throws a 502 CommerceError carrying errors when a 200 response has an errors array", async () => {
    const errors = [{ message: "Field 'x' doesn't exist" }];
    const { client } = setup(() => json({ errors }));
    const error = await client.query("query Q { ok }").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CommerceError);
    expect((error as CommerceError).status).toBe(502);
    expect((error as CommerceError).message).toBe("Field 'x' doesn't exist");
    expect((error as CommerceError).details).toEqual(errors);
  });
});

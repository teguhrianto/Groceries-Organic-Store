import { describe, expect, it } from "vitest";
import { mapProduct, type MapContext } from "../src/mapping.js";
import { node, variant } from "./fixtures.js";

const ctx = (overrides: Partial<MapContext> = {}): MapContext => ({
  mapping: {},
  readInventory: false,
  maxStock: 24,
  ...overrides,
});

describe("mapProduct", () => {
  it("maps core fields", () => {
    const product = mapProduct(node(), ctx())!;
    expect(product).toMatchObject({
      id: "gid://shopify/ProductVariant/1",
      slug: "heirloom-tomatoes",
      name: "Heirloom Tomatoes",
      description: "Deep-red and juicy.",
      priceCents: 650,
      currency: "GBP",
      farmer: "Cedar Grove Farm",
      image: "https://cdn.shopify.com/t.jpg",
      imageAlt: "Ripe tomatoes",
    });
  });

  it("uses the first available variant, else the first variant with stock 0", () => {
    const available = mapProduct(
      node({
        variants: {
          nodes: [
            variant({ id: "v1", availableForSale: false }),
            variant({ id: "v2", price: { amount: "8.00", currencyCode: "GBP" } }),
          ],
        },
      }),
      ctx(),
    )!;
    expect(available.id).toBe("v2");
    expect(available.priceCents).toBe(800);

    const soldOut = mapProduct(
      node({
        variants: {
          nodes: [variant({ id: "v1", availableForSale: false }), variant({ id: "v2", availableForSale: false })],
        },
      }),
      ctx(),
    )!;
    expect(soldOut.id).toBe("v1");
    expect(soldOut.stock).toBe(0);
  });

  it("returns null when there are no variants", () => {
    expect(mapProduct(node({ variants: { nodes: [] } }), ctx())).toBeNull();
  });

  it("omits compareAtCents when compareAtPrice is not higher than price", () => {
    const equal = mapProduct(
      node({ variants: { nodes: [variant({ compareAtPrice: { amount: "6.50", currencyCode: "GBP" } })] } }),
      ctx(),
    )!;
    const lower = mapProduct(
      node({ variants: { nodes: [variant({ compareAtPrice: { amount: "5.00", currencyCode: "GBP" } })] } }),
      ctx(),
    )!;
    expect(equal.compareAtCents).toBeUndefined();
    expect(equal.badges).not.toContain("sale");
    expect(lower.compareAtCents).toBeUndefined();
  });

  it("sets compareAtCents and the sale badge when compareAtPrice is higher", () => {
    const product = mapProduct(
      node({ variants: { nodes: [variant({ compareAtPrice: { amount: "7.80", currencyCode: "GBP" } })] } }),
      ctx(),
    )!;
    expect(product.compareAtCents).toBe(780);
    expect(product.badges).toContain("sale");
  });

  it("falls back to empty image strings and an empty description when null", () => {
    const product = mapProduct(
      node({ featuredImage: null, description: null, vendor: null }),
      ctx(),
    )!;
    expect(product.image).toBe("");
    expect(product.imageAlt).toBe("Heirloom Tomatoes");
    expect(product.description).toBe("");
    expect(product.farmer).toBe("");
  });

  describe("category", () => {
    it("matches a collection handle that is a category id", () => {
      const product = mapProduct(node({ collections: { nodes: [{ handle: "fruits" }] } }), ctx())!;
      expect(product.category).toBe("fruits");
    });

    it("falls back to productType, then tags", () => {
      expect(mapProduct(node({ productType: "Greens" }), ctx())!.category).toBe("greens");
      expect(mapProduct(node({ tags: ["bakery"] }), ctx())!.category).toBe("bakery");
    });

    it("uses the mapping table for collection handles and product types", () => {
      const mapping = { category: { "fresh-veg": "vegetables", "milk-and-eggs": "dairy-eggs" } } as const;
      expect(
        mapProduct(node({ collections: { nodes: [{ handle: "fresh-veg" }] } }), ctx({ mapping }))!.category,
      ).toBe("vegetables");
      expect(mapProduct(node({ productType: "Milk-and-Eggs" }), ctx({ mapping }))!.category).toBe(
        "dairy-eggs",
      );
    });

    it("honours a mapping function", () => {
      const mapping = { category: () => "bakery" as const };
      expect(mapProduct(node(), ctx({ mapping }))!.category).toBe("bakery");
    });

    it('falls back to "pantry"', () => {
      expect(mapProduct(node({ productType: "Gadgets" }), ctx())!.category).toBe("pantry");
    });
  });

  describe("unit", () => {
    it("prefers the configured metafield", () => {
      const product = mapProduct(
        node({ unit: { value: "per lb" } }),
        ctx({ mapping: { metafields: { unit: "custom.unit" } } }),
      )!;
      expect(product.unit).toBe("per lb");
    });

    it('uses the variant title unless it is "Default Title", else "each"', () => {
      const titled = mapProduct(node({ variants: { nodes: [variant({ title: "500g" })] } }), ctx())!;
      expect(titled.unit).toBe("500g");
      expect(mapProduct(node(), ctx())!.unit).toBe("each");
    });
  });

  it('maps known tags to badges case-insensitively and the "featured" tag to featured', () => {
    const product = mapProduct(node({ tags: ["Organic", "LOCAL", "featured", "random"] }), ctx())!;
    expect(product.badges).toEqual(["organic", "local"]);
    expect(product.featured).toBe(true);
    expect(mapProduct(node(), ctx())!.featured).toBeUndefined();
  });

  describe("stock", () => {
    it("uses quantityAvailable when readInventory is true", () => {
      const product = mapProduct(
        node({ variants: { nodes: [variant({ quantityAvailable: 9 })] } }),
        ctx({ readInventory: true }),
      )!;
      expect(product.stock).toBe(9);
    });

    it("uses availableForSale and maxStock when readInventory is false", () => {
      const withQty = node({ variants: { nodes: [variant({ quantityAvailable: 3 })] } });
      expect(mapProduct(withQty, ctx({ maxStock: 12 }))!.stock).toBe(12);
      const unavailable = node({ variants: { nodes: [variant({ availableForSale: false })] } });
      expect(mapProduct(unavailable, ctx())!.stock).toBe(0);
    });

    it("treats an available variant with quantityAvailable <= 0 as continue-selling (maxStock)", () => {
      for (const quantityAvailable of [0, -3]) {
        const product = mapProduct(
          node({ variants: { nodes: [variant({ quantityAvailable, availableForSale: true })] } }),
          ctx({ readInventory: true, maxStock: 24 }),
        )!;
        expect(product.stock).toBe(24);
        expect(product.badges).not.toContain("low-stock");
      }
    });

    it("adds the low-stock badge when readInventory and 0 < stock <= 5", () => {
      const low = mapProduct(
        node({ variants: { nodes: [variant({ quantityAvailable: 3 })] } }),
        ctx({ readInventory: true }),
      )!;
      expect(low.badges).toContain("low-stock");
      const none = mapProduct(
        node({ variants: { nodes: [variant({ quantityAvailable: 0, availableForSale: false })] } }),
        ctx({ readInventory: true }),
      )!;
      expect(none.badges).not.toContain("low-stock");
    });
  });

  describe("rating", () => {
    const mapping = { metafields: { rating: "reviews.rating", ratingCount: "reviews.rating_count" } };

    it("parses a plain number and a JSON rating value", () => {
      const plain = mapProduct(node({ rating: { value: "4.5" }, ratingCount: { value: "12" } }), ctx({ mapping }))!;
      expect(plain.rating).toBe(4.5);
      expect(plain.reviewCount).toBe(12);
      const json = mapProduct(
        node({ rating: { value: '{"value":"4.2","scale_min":"1.0","scale_max":"5.0"}' }, ratingCount: { value: "3" } }),
        ctx({ mapping }),
      )!;
      expect(json.rating).toBe(4.2);
    });

    it("defaults to 0 / 0", () => {
      const product = mapProduct(node(), ctx())!;
      expect(product.rating).toBe(0);
      expect(product.reviewCount).toBe(0);
    });
  });

  it("parses notes from a JSON array or newline-separated metafield", () => {
    const mapping = { metafields: { notes: "custom.notes" } };
    expect(mapProduct(node({ notes: { value: '["Sweet","Juicy"]' } }), ctx({ mapping }))!.notes).toEqual([
      "Sweet",
      "Juicy",
    ]);
    expect(mapProduct(node({ notes: { value: "Sweet\nJuicy" } }), ctx({ mapping }))!.notes).toEqual([
      "Sweet",
      "Juicy",
    ]);
  });

  it("lets toProduct override the defaults", () => {
    const product = mapProduct(
      node(),
      ctx({ mapping: { toProduct: (_node, defaults) => ({ ...defaults, name: "Custom" }) } }),
    )!;
    expect(product.name).toBe("Custom");
  });
});

import { describe, expect, it } from "vitest";
import {
  categories,
  getFeaturedProducts,
  getProduct,
  getProductsByCategory,
  getRelatedProducts,
  products,
  searchProducts,
} from "../src/catalog.js";

describe("catalog", () => {
  it("has unique ids and slugs", () => {
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
    expect(new Set(products.map((product) => product.slug)).size).toBe(products.length);
  });

  it("has valid prices, stock and category references", () => {
    const categoryIds = new Set(categories.map((category) => category.id));
    for (const product of products) {
      expect(product.priceCents).toBeGreaterThan(0);
      expect(product.currency).toBe("GBP");
      expect(product.stock).toBeGreaterThanOrEqual(0);
      expect(categoryIds.has(product.category)).toBe(true);
      expect(product.image.startsWith("/")).toBe(true);
      expect(product.rating).toBeGreaterThanOrEqual(0);
      expect(product.rating).toBeLessThanOrEqual(5);
    }
  });

  it("finds products by slug and category", () => {
    expect(getProduct("heirloom-tomatoes")?.name).toBe("Heirloom Tomatoes");
    expect(getProduct("does-not-exist")).toBeUndefined();
    expect(getProductsByCategory("bakery").every((product) => product.category === "bakery")).toBe(
      true,
    );
    expect(getProductsByCategory("all")).toHaveLength(products.length);
  });

  it("returns featured products", () => {
    expect(getFeaturedProducts().length).toBeGreaterThanOrEqual(4);
  });

  it("returns related products without the current one", () => {
    const product = products[0]!;
    const related = getRelatedProducts(product, 4);
    expect(related).toHaveLength(4);
    expect(related.some((item) => item.id === product.id)).toBe(false);
  });

  it("searches names, farmers and descriptions", () => {
    expect(searchProducts("sourdough").map((product) => product.slug)).toContain(
      "country-sourdough",
    );
    expect(searchProducts("moss").length).toBeGreaterThan(0);
    expect(searchProducts("")).toHaveLength(products.length);
    expect(searchProducts("zzzzzz")).toHaveLength(0);
  });
});

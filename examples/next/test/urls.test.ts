import { describe, expect, it } from "vitest";
import { absoluteUrl } from "../lib/urls";

describe("absoluteUrl", () => {
  it("prefixes site-relative paths with the site URL", () => {
    expect(absoluteUrl("https://shop.example.com", "/products/tomato.jpg")).toBe(
      "https://shop.example.com/products/tomato.jpg",
    );
  });

  it("leaves absolute URLs (for example a Shopify CDN image) untouched", () => {
    expect(absoluteUrl("http://localhost:3000", "https://cdn.shopify.com/t.jpg")).toBe(
      "https://cdn.shopify.com/t.jpg",
    );
  });

  it("returns an empty string for an empty value", () => {
    expect(absoluteUrl("https://shop.example.com", "")).toBe("");
  });
});

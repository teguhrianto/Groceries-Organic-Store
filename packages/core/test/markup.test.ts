import { describe, expect, it } from "vitest";
import { createCart } from "../src/cart.js";
import { products } from "../src/catalog.js";
import {
  cartDrawerMarkup,
  productCardFallback,
  productCardMarkup,
  quantityStepperFallback,
} from "../src/markup.js";

const tomato = products[0]!;

describe("product card markup", () => {
  it("renders product details and an add button", () => {
    const html = productCardMarkup(tomato);
    expect(html).toContain("Heirloom Tomatoes");
    expect(html).toContain("Cedar Grove Farm");
    expect(html).toContain("£6.50");
    expect(html).toContain("data-fc-add");
    expect(html).toContain("/products/heirloom-tomatoes");
  });

  it("renders a no-JS fallback with a product link", () => {
    const html = productCardFallback(tomato);
    expect(html).toContain("fc-add--link");
    expect(html).not.toContain("data-fc-add");
  });

  it("escapes untrusted product text", () => {
    const html = productCardMarkup({ ...tomato, name: '<script>alert("x")</script>' });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("omits the rating when reviewCount is 0", () => {
    const html = productCardMarkup({ ...tomato, rating: 0, reviewCount: 0 });
    expect(html).not.toContain("fc-rating");
  });

  it("still shows the rating when reviewCount > 0", () => {
    const html = productCardMarkup(tomato);
    expect(html).toContain("fc-rating");
  });

  it("marks sold-out products as disabled", () => {
    const html = productCardMarkup({ ...tomato, stock: 0 });
    expect(html).toContain("disabled");
    expect(html).toContain("Sold out");
  });
});

describe("cart drawer markup", () => {
  it("shows an empty state", () => {
    const cart = createCart({ storage: null });
    const html = cartDrawerMarkup(cart.getState());
    expect(html).toContain("Your basket is empty");
    expect(html).toContain("Browse the harvest");
  });

  it("shows lines, quantities and totals", () => {
    const cart = createCart({ storage: null });
    cart.add(tomato, 2);
    const html = cartDrawerMarkup(cart.getState());
    expect(html).toContain("Heirloom Tomatoes");
    expect(html).toContain("£13.00");
    expect(html).toContain('data-fc-action="inc"');
    expect(html).toContain("£47.00");
    expect(html).toContain("Add");
  });
});

describe("stepper fallback", () => {
  it("renders a read-only quantity control for SSR", () => {
    const html = quantityStepperFallback(3, "Quantity");
    expect(html).toContain('value="3"');
    expect(html).toContain("readonly");
    expect(html).toContain("Quantity");
  });
});

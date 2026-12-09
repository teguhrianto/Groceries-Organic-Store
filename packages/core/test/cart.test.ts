import { describe, expect, it, vi } from "vitest";
import { createCart, getDefaultCart, setDefaultCart } from "../src/cart.js";
import { products } from "../src/catalog.js";
import { discountPercent, formatMoney, formatRating } from "../src/money.js";
import { createMemoryStorage } from "../src/storage.js";

const tomato = products[0]!;
const eggs = products.find((product) => product.slug === "pasture-eggs")!;

describe("formatMoney", () => {
  it("formats minor units using the requested currency and locale", () => {
    expect(formatMoney(650, "USD", "en-US")).toBe("$6.50");
    expect(formatMoney(650, "EUR", "de-DE")).toContain("6,50");
  });

  it("handles zero-decimal currencies", () => {
    expect(formatMoney(1200, "JPY", "en-US")).toBe("¥1,200");
  });

  it("falls back gracefully for invalid currency codes", () => {
    expect(formatMoney(100, "NOPE")).toBe("NOPE 1.00");
  });
});

describe("formatRating and discountPercent", () => {
  it("formats ratings to one decimal", () => {
    expect(formatRating(4.85)).toBe("4.9");
    expect(formatRating(5)).toBe("5.0");
    expect(formatRating(Number.NaN)).toBe("—");
  });

  it("calculates sale percentages", () => {
    expect(discountPercent(650, 780)).toBe(17);
    expect(discountPercent(650, 650)).toBeNull();
    expect(discountPercent(650, undefined)).toBeNull();
  });
});

describe("createCart", () => {
  const makeCart = () =>
    createCart({ storage: null, storageKey: "test", currency: "USD", locale: "en-US" });

  it("starts empty", () => {
    const cart = makeCart();
    expect(cart.getState()).toMatchObject({ count: 0, subtotalCents: 0, lines: [] });
    expect(cart.has(tomato.id)).toBe(false);
  });

  it("reports the currency of the products in the basket, else the configured default", () => {
    const cart = makeCart();
    expect(cart.getState().currency).toBe("USD");
    cart.add({ ...tomato, currency: "JPY" });
    expect(cart.getState().currency).toBe("JPY");
    cart.clear();
    expect(cart.getState().currency).toBe("USD");
  });

  it("adds, merges and totals lines", () => {
    const cart = makeCart();
    cart.add(tomato);
    cart.add(tomato, 2);
    expect(cart.quantityOf(tomato.id)).toBe(3);
    expect(cart.getState().count).toBe(3);
    expect(cart.getState().subtotalCents).toBe(tomato.priceCents * 3);
    expect(cart.getState().lines).toHaveLength(1);
  });

  it("clamps quantities to stock and maxQuantity", () => {
    const cart = makeCart();
    cart.add(tomato, 1000);
    expect(cart.quantityOf(tomato.id)).toBe(Math.min(24, tomato.stock));
    cart.setQuantity(tomato.id, 0);
    expect(cart.has(tomato.id)).toBe(false);
  });

  it("increments and decrements without dropping below one", () => {
    const cart = makeCart();
    cart.add(eggs);
    cart.increment(eggs.id, 1);
    expect(cart.quantityOf(eggs.id)).toBe(2);
    cart.increment(eggs.id, -10);
    expect(cart.has(eggs.id)).toBe(false);
  });

  it("removes lines and clears the cart", () => {
    const cart = makeCart();
    cart.add(tomato);
    cart.add(eggs);
    cart.remove(tomato.id);
    expect(cart.getState().lines).toHaveLength(1);
    cart.clear();
    expect(cart.getState().lines).toHaveLength(0);
  });

  it("reports free-shipping progress", () => {
    const cart = createCart({ storage: null, freeShippingThresholdCents: 1000 });
    cart.add(tomato);
    expect(cart.getState().amountToFreeShippingCents).toBe(350);
    cart.add(tomato, 1);
    expect(cart.getState().amountToFreeShippingCents).toBe(0);
  });

  it("notifies subscribers and supports unsubscribe", () => {
    const cart = makeCart();
    const listener = vi.fn();
    const unsubscribe = cart.subscribe(listener);
    cart.add(tomato);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].count).toBe(1);
    unsubscribe();
    cart.add(tomato);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("persists and rehydrates lines", () => {
    const storage = createMemoryStorage();
    const first = createCart({ storage, storageKey: "persist" });
    first.add(tomato, 2);
    first.add(eggs);

    const second = createCart({ storage, storageKey: "persist" });
    expect(second.getState().count).toBe(3);
    expect(second.quantityOf(tomato.id)).toBe(2);
    expect(second.quantityOf(eggs.id)).toBe(1);
  });

  it("ignores corrupted persisted state", () => {
    const storage = createMemoryStorage({ "bad-cart": "{not json" });
    const cart = createCart({ storage, storageKey: "bad-cart" });
    expect(cart.getState().count).toBe(0);
  });

  it("ignores products with no stock", () => {
    const cart = makeCart();
    cart.add({ ...tomato, stock: 0 });
    expect(cart.getState().count).toBe(0);
  });
});

describe("default cart", () => {
  it("can be replaced for adapters and tests", () => {
    const custom = createCart({ storage: null });
    setDefaultCart(custom);
    expect(getDefaultCart()).toBe(custom);
    setDefaultCart(undefined);
    expect(getDefaultCart()).not.toBe(custom);
  });
});

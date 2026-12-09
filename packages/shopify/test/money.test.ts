import { describe, expect, it } from "vitest";
import { toMinorUnits } from "../src/money.js";

describe("toMinorUnits", () => {
  it("converts two-decimal currencies without float error", () => {
    expect(toMinorUnits("19.99", "GBP")).toBe(1999);
    expect(toMinorUnits("0.29", "GBP")).toBe(29);
    expect(toMinorUnits("6.5", "GBP")).toBe(650);
    expect(toMinorUnits("6", "GBP")).toBe(600);
  });

  it("handles zero-decimal currencies", () => {
    expect(toMinorUnits("1500", "JPY")).toBe(1500);
    expect(toMinorUnits("1500.0", "JPY")).toBe(1500);
  });

  it("handles three-decimal currencies", () => {
    expect(toMinorUnits("1.234", "KWD")).toBe(1234);
  });

  it("rounds half up beyond the currency's digits", () => {
    expect(toMinorUnits("1.005", "GBP")).toBe(101);
  });
});

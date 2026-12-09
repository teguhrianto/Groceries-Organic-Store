import { describe, expect, it } from "vitest";
import { CommerceError } from "@freshcery/core";
import { basketSignature, removedIdsFromError } from "../lib/checkout-flow";

const line = (id: string, quantity: number) => ({ product: { id }, quantity });

describe("basketSignature", () => {
  it("changes when a line is removed or a quantity changes", () => {
    const base = basketSignature([line("a", 1), line("b", 2)]);
    expect(basketSignature([line("a", 1), line("b", 2)])).toBe(base);
    expect(basketSignature([line("a", 1)])).not.toBe(base);
    expect(basketSignature([line("a", 1), line("b", 3)])).not.toBe(base);
  });

  it("is order-independent", () => {
    expect(basketSignature([line("a", 1), line("b", 2)])).toBe(
      basketSignature([line("b", 2), line("a", 1)]),
    );
  });
});

describe("removedIdsFromError", () => {
  it("reads removedProductIds from a 409 CommerceError", () => {
    const error = new CommerceError("None of the items in your basket are available.", 409, {
      removedProductIds: ["a", "b"],
    });
    expect(removedIdsFromError(error)).toEqual(["a", "b"]);
  });

  it("returns an empty list for other errors", () => {
    expect(removedIdsFromError(new CommerceError("nope", 422, [{ message: "x" }]))).toEqual([]);
    expect(removedIdsFromError(new Error("boom"))).toEqual([]);
    expect(removedIdsFromError("string")).toEqual([]);
    expect(removedIdsFromError(new CommerceError("x", 409, { removedProductIds: "a" }))).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { paginate } from "../src/pagination.js";

const items = Array.from({ length: 18 }, (_, index) => index + 1);

describe("paginate", () => {
  it("slices the first page and exposes range metadata", () => {
    const page = paginate(items, 1, 9);
    expect(page.items).toEqual(items.slice(0, 9));
    expect(page).toMatchObject({
      page: 1,
      pageCount: 2,
      total: 18,
      start: 1,
      end: 9,
      hasPrevious: false,
      hasNext: true,
      pages: [1, 2],
    });
  });

  it("slices a later page", () => {
    const page = paginate(items, 2, 9);
    expect(page.items).toEqual(items.slice(9));
    expect(page).toMatchObject({ start: 10, end: 18, hasPrevious: true, hasNext: false });
  });

  it("clamps invalid and out-of-range pages", () => {
    expect(paginate(items, -2, 9).page).toBe(1);
    expect(paginate(items, 99, 9).page).toBe(2);
    expect(paginate(items, Number.NaN, 9).page).toBe(1);
  });

  it("handles empty and oversized page sizes", () => {
    expect(paginate([], 3, 9)).toMatchObject({
      items: [],
      page: 1,
      pageCount: 1,
      total: 0,
      start: 0,
      end: 0,
    });
    expect(paginate(items, 1, 100).items).toHaveLength(18);
  });
});

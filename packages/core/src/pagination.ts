export interface PageSlice<T> {
  items: T[];
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
  /** 1-based index of the first item on this page, or 0 when empty. */
  start: number;
  /** 1-based index of the last item on this page, or 0 when empty. */
  end: number;
  hasPrevious: boolean;
  hasNext: boolean;
  pages: number[];
}

/**
 * Slice a list into a stable, clamped page.
 *
 * Invalid page/pageSize values are normalized instead of throwing so URL
 * params can be passed straight through. A page beyond the end returns the
 * last page; an empty list is page 1 of 1 with `items: []`.
 */
export function paginate<T>(
  items: readonly T[],
  page = 1,
  pageSize = 9,
): PageSlice<T> {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const offset = (current - 1) * size;
  const pageItems = items.slice(offset, offset + size);

  return {
    items: pageItems,
    page: current,
    pageSize: size,
    pageCount,
    total,
    start: total === 0 ? 0 : offset + 1,
    end: total === 0 ? 0 : offset + pageItems.length,
    hasPrevious: current > 1,
    hasNext: current < pageCount,
    pages: Array.from({ length: pageCount }, (_, index) => index + 1),
  };
}

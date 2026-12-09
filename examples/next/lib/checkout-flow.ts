import { CommerceError } from "@freshcery/core";

/** A stable fingerprint of the basket's lines, ignoring their order. */
export function basketSignature(
  lines: ReadonlyArray<{ product: { id: string }; quantity: number }>,
): string {
  return lines
    .map((line) => `${line.product.id}:${line.quantity}`)
    .sort()
    .join("|");
}

/**
 * The product ids the adapter dropped when it refused to create a checkout
 * because nothing in the basket was available (a 409 `CommerceError`).
 */
export function removedIdsFromError(error: unknown): string[] {
  if (!(error instanceof CommerceError) || error.status !== 409) return [];
  const ids = (error.details as { removedProductIds?: unknown } | undefined)?.removedProductIds;
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
}

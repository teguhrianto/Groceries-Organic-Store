/**
 * Format a price expressed in minor units (cents) using the platform's
 * Intl.NumberFormat. Works on the server and in the browser.
 */
export function formatMoney(cents: number, currency = "USD", locale = "en-US"): string {
  if (!Number.isFinite(cents)) return "";
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    });
    const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    return formatter.format(cents / 10 ** digits);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

/** 4.9 -> "4.9", 5 -> "5.0" */
export function formatRating(rating: number): string {
  if (!Number.isFinite(rating)) return "—";
  return (Math.round((rating + Number.EPSILON) * 10) / 10).toFixed(1);
}

/** Percentage saved versus compare-at price, e.g. 19 for 19% off. */
export function discountPercent(priceCents: number, compareAtCents?: number): number | null {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}

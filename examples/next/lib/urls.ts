/**
 * Resolve an asset path against the site URL. Absolute URLs (for example a
 * Shopify CDN image) are returned as-is; an empty value stays empty.
 */
export function absoluteUrl(siteUrl: string, value: string): string {
  if (!value) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return value;
  return `${siteUrl.replace(/\/$/, "")}${value.startsWith("/") ? "" : "/"}${value}`;
}

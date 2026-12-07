/**
 * HTMLElement is not defined during SSR. Importing element modules must still
 * be safe so adapters can render their SSR fallbacks in Node.
 */
export const HTMLElementBase = (
  typeof HTMLElement !== "undefined" ? HTMLElement : class {}
) as typeof HTMLElement;

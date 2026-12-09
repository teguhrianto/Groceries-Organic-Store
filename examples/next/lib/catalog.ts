import { cache } from "react";
import { getProduct, products as staticProducts, type CategoryId, type Product } from "@freshcery/core";
import { commerce, isShopify } from "./commerce";

/**
 * Server-side catalog loaders. In the default (REST demo) mode they serve the
 * bundled catalog; with NEXT_PUBLIC_COMMERCE_PROVIDER=shopify they load through
 * the active commerce adapter.
 */
export const loadProducts = cache(async (): Promise<Product[]> =>
  isShopify ? commerce.listProducts() : staticProducts,
);

export async function loadProduct(slug: string): Promise<Product | undefined> {
  if (!isShopify) return getProduct(slug);
  if (commerce.getProduct) return (await commerce.getProduct(slug)) ?? undefined;
  return (await loadProducts()).find((product) => product.slug === slug);
}

export async function loadFeatured(limit: number): Promise<Product[]> {
  const items = await loadProducts();
  const featured = items.filter((product) => product.featured);
  return (featured.length > 0 ? featured : items).slice(0, limit);
}

export async function loadRelated(product: Product, limit: number): Promise<Product[]> {
  const items = (await loadProducts()).filter((item) => item.id !== product.id);
  return items
    .filter((item) => item.category === product.category)
    .concat(items.filter((item) => item.category !== product.category))
    .slice(0, limit);
}

export function filterProducts(
  items: Product[],
  { category, query }: { category: CategoryId | "all"; query: string },
): Product[] {
  const needle = query.trim().toLowerCase();
  return items.filter((product) => {
    if (category !== "all" && product.category !== category) return false;
    if (!needle) return true;
    return [product.name, product.farmer, product.description, product.category]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

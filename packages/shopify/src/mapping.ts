import { categories, type CategoryId, type Product, type ProductBadge } from "@freshcery/core";
import { toMinorUnits } from "./money.js";

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyMetafield {
  value: string;
}

export interface ShopifyVariantNode {
  id: string;
  title: string;
  availableForSale: boolean;
  /** Present only when the adapter is created with `readInventory: true`. */
  quantityAvailable?: number | null;
  price: ShopifyMoney;
  compareAtPrice: ShopifyMoney | null;
}

/** The shape the adapter's product queries return. */
export interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  description: string | null;
  vendor: string | null;
  tags: string[];
  productType: string | null;
  availableForSale: boolean;
  featuredImage: { url: string; altText: string | null } | null;
  collections: { nodes: { handle: string }[] };
  variants: { nodes: ShopifyVariantNode[] };
  /** Aliased metafields, selected only when configured in `mapping.metafields`. */
  unit?: ShopifyMetafield | null;
  rating?: ShopifyMetafield | null;
  ratingCount?: ShopifyMetafield | null;
  notes?: ShopifyMetafield | null;
}

export interface ShopifyMapping {
  /**
   * Map collection handles / product types / tags (lowercase) to a Freshcery
   * category, or compute one. Values that already equal a category id match
   * without configuration.
   */
  category?:
    | Record<string, CategoryId>
    | ((node: ShopifyProductNode) => CategoryId | undefined);
  /** Metafields as "namespace.key". They must be exposed to the Storefront API. */
  metafields?: { unit?: string; rating?: string; ratingCount?: string; notes?: string };
  /** Final say over the mapped product. */
  toProduct?: (node: ShopifyProductNode, defaults: Product) => Product;
}

export interface MapContext {
  mapping: ShopifyMapping;
  readInventory: boolean;
  maxStock: number;
}

const BADGES: readonly ProductBadge[] = [
  "organic",
  "local",
  "seasonal",
  "baked-daily",
  "low-stock",
  "sale",
  "new",
];
const LOW_STOCK_THRESHOLD = 5;
const categoryIds = new Set<string>(categories.map((category) => category.id));

function resolveCategory(node: ShopifyProductNode, mapping: ShopifyMapping): CategoryId {
  if (typeof mapping.category === "function") {
    const result = mapping.category(node);
    if (result) return result;
  }
  const table = typeof mapping.category === "object" ? mapping.category : {};
  const candidates = [
    ...node.collections.nodes.map((collection) => collection.handle),
    node.productType ?? "",
    ...node.tags,
  ]
    .map((candidate) => candidate.trim().toLowerCase())
    .filter(Boolean);

  for (const candidate of candidates) {
    const mapped = table[candidate];
    if (mapped) return mapped;
    if (categoryIds.has(candidate)) return candidate as CategoryId;
  }
  return "pantry";
}

function parseRating(value: string | undefined): number {
  if (!value) return 0;
  let raw: unknown = value;
  if (value.trim().startsWith("{")) {
    try {
      raw = (JSON.parse(value) as { value?: unknown }).value;
    } catch {
      return 0;
    }
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function parseCount(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function parseNotes(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  let notes: string[] = [];
  if (value.trim().startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) notes = parsed.filter((item): item is string => typeof item === "string");
    } catch {
      // fall through to line splitting
    }
  }
  if (notes.length === 0) notes = value.split("\n");
  notes = notes.map((note) => note.trim()).filter(Boolean);
  return notes.length > 0 ? notes : undefined;
}

/** Map a Shopify product to a Freshcery `Product`, or null when it has no variants. */
export function mapProduct(node: ShopifyProductNode, context: MapContext): Product | null {
  const chosen =
    node.variants.nodes.find((variant) => variant.availableForSale) ?? node.variants.nodes[0];
  if (!chosen) return null;

  const priceCents = toMinorUnits(chosen.price.amount, chosen.price.currencyCode);
  const compareAt = chosen.compareAtPrice
    ? toMinorUnits(chosen.compareAtPrice.amount, chosen.compareAtPrice.currencyCode)
    : 0;
  const onSale = compareAt > priceCents;

  // An available variant reporting quantityAvailable <= 0 is "continue selling when
  // out of stock" (preorder, bakery): treat it like unknown stock, not sold out.
  const stock =
    context.readInventory &&
    typeof chosen.quantityAvailable === "number" &&
    chosen.quantityAvailable > 0
      ? chosen.quantityAvailable
      : chosen.availableForSale
        ? context.maxStock
        : 0;

  const tags = node.tags.map((tag) => tag.trim().toLowerCase());
  const badges = new Set<ProductBadge>(BADGES.filter((badge) => tags.includes(badge)));
  if (onSale) badges.add("sale");
  if (context.readInventory && stock > 0 && stock <= LOW_STOCK_THRESHOLD) badges.add("low-stock");

  const unit =
    node.unit?.value?.trim() ||
    (chosen.title && chosen.title !== "Default Title" ? chosen.title : "") ||
    "each";

  const defaults: Product = {
    id: chosen.id,
    slug: node.handle,
    name: node.title,
    description: node.description ?? "",
    priceCents,
    ...(onSale ? { compareAtCents: compareAt } : {}),
    currency: chosen.price.currencyCode,
    unit,
    category: resolveCategory(node, context.mapping),
    farmer: node.vendor ?? "",
    image: node.featuredImage?.url ?? "",
    imageAlt: node.featuredImage?.altText || node.title,
    badges: [...badges],
    rating: parseRating(node.rating?.value),
    reviewCount: parseCount(node.ratingCount?.value),
    stock,
    ...(tags.includes("featured") ? { featured: true } : {}),
    ...(parseNotes(node.notes?.value) ? { notes: parseNotes(node.notes?.value)! } : {}),
  };

  return context.mapping.toProduct ? context.mapping.toProduct(node, defaults) : defaults;
}

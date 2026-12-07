export type CategoryId =
  | "vegetables"
  | "fruits"
  | "greens"
  | "bakery"
  | "dairy-eggs"
  | "pantry";

export type ProductBadge =
  | "organic"
  | "local"
  | "seasonal"
  | "baked-daily"
  | "low-stock"
  | "sale"
  | "new";

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Price in minor units (cents). 650 = $6.50. */
  priceCents: number;
  /** Original price in minor units, when on sale. */
  compareAtCents?: number;
  /** ISO 4217 currency code. */
  currency: string;
  /** Human readable unit, e.g. "per lb" or "per dozen". */
  unit: string;
  category: CategoryId;
  farmer: string;
  image: string;
  imageAlt: string;
  badges: ProductBadge[];
  rating: number;
  reviewCount: number;
  stock: number;
  featured?: boolean;
  notes?: string[];
}

export interface CartLine {
  product: Product;
  quantity: number;
}

export interface CartTotals {
  count: number;
  subtotalCents: number;
}

export interface CartState extends CartTotals {
  lines: CartLine[];
  currency: string;
  locale: string;
  freeShippingThresholdCents: number;
  amountToFreeShippingCents: number;
  updatedAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CartOptions {
  currency?: string;
  locale?: string;
  storageKey?: string;
  /** Pass `null` to disable persistence (useful for tests and SSR). */
  storage?: StorageLike | null;
  maxQuantity?: number;
  freeShippingThresholdCents?: number;
}

export interface CartStore {
  getState(): CartState;
  subscribe(listener: (state: CartState) => void): () => void;
  add(product: Product, quantity?: number): void;
  remove(productId: string): void;
  setQuantity(productId: string, quantity: number): void;
  increment(productId: string, delta?: number): void;
  clear(): void;
  has(productId: string): boolean;
  quantityOf(productId: string): number;
  dispose(): void;
}

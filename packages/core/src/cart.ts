import { getLocalStorage } from "./storage.js";
import type { CartLine, CartOptions, CartState, CartStore, Product, StorageLike } from "./types.js";

const STORAGE_VERSION = 1;
const DEFAULT_STORAGE_KEY = "freshcery.cart.v1";
const DEFAULT_MAX_QUANTITY = 24;
const DEFAULT_FREE_SHIPPING_CENTS = 6000;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Partial<Product>;
  return (
    typeof product.id === "string" &&
    typeof product.slug === "string" &&
    typeof product.name === "string" &&
    typeof product.priceCents === "number" &&
    Number.isFinite(product.priceCents) &&
    typeof product.stock === "number"
  );
}

function parseLines(raw: string | null, maxQuantity: number): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as { version?: number; lines?: unknown };
    if (parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.lines)) return [];
    return parsed.lines.flatMap((line) => {
      if (!line || typeof line !== "object") return [];
      const candidate = line as { product?: unknown; quantity?: unknown };
      if (!isProduct(candidate.product) || typeof candidate.quantity !== "number") return [];
      const quantity = clamp(Math.floor(candidate.quantity), 1, Math.min(maxQuantity, candidate.product.stock));
      if (quantity < 1) return [];
      return [{ product: candidate.product, quantity }];
    });
  } catch {
    return [];
  }
}

function buildState(
  lines: CartLine[],
  options: {
    currency: string;
    locale: string;
    freeShippingThresholdCents: number;
  },
): CartState {
  let count = 0;
  let subtotalCents = 0;
  for (const line of lines) {
    count += line.quantity;
    subtotalCents += line.product.priceCents * line.quantity;
  }
  return {
    lines,
    count,
    subtotalCents,
    // The products' own currency wins; the configured currency is the default
    // for an empty basket. Mixed-currency baskets are not supported.
    currency: lines[0]?.product.currency ?? options.currency,
    locale: options.locale,
    freeShippingThresholdCents: options.freeShippingThresholdCents,
    amountToFreeShippingCents: Math.max(0, options.freeShippingThresholdCents - subtotalCents),
    updatedAt: Date.now(),
  };
}

/**
 * Create an isolated cart store. State is persisted to `storageKey` when a
 * storage implementation is available and synchronised across tabs.
 */
export function createCart(options: CartOptions = {}): CartStore {
  const currency = options.currency ?? "GBP";
  const locale = options.locale ?? "en-GB";
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
  const maxQuantity = options.maxQuantity ?? DEFAULT_MAX_QUANTITY;
  const freeShippingThresholdCents =
    options.freeShippingThresholdCents ?? DEFAULT_FREE_SHIPPING_CENTS;
  const storage: StorageLike | null =
    options.storage === undefined ? getLocalStorage() : options.storage;

  const listeners = new Set<(state: CartState) => void>();
  const config = { currency, locale, freeShippingThresholdCents };

  let lines = parseLines(storage?.getItem(storageKey) ?? null, maxQuantity);
  let state = buildState(lines, config);

  const emit = () => {
    for (const listener of listeners) listener(state);
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent<CartState>("fc:cart-change", { detail: state }));
    }
  };

  const persist = () => {
    if (!storage) return;
    try {
      storage.setItem(
        storageKey,
        JSON.stringify({
          version: STORAGE_VERSION,
          currency,
          lines,
        }),
      );
    } catch {
      // Quota or privacy errors should never break the shopping experience.
    }
  };

  const commit = (nextLines: CartLine[], shouldPersist = true) => {
    lines = nextLines;
    state = buildState(lines, config);
    if (shouldPersist) persist();
    emit();
  };

  const findLine = (productId: string) => lines.find((line) => line.product.id === productId);

  const setQuantity = (productId: string, quantity: number) => {
    const line = findLine(productId);
    if (!line) return;
    if (quantity <= 0) {
      commit(lines.filter((item) => item.product.id !== productId));
      return;
    }
    const nextQuantity = clamp(Math.floor(quantity), 1, Math.min(maxQuantity, line.product.stock));
    commit(
      lines.map((item) =>
        item.product.id === productId ? { ...item, quantity: nextQuantity } : item,
      ),
    );
  };

  const readStorage = () => {
    if (!storage) return;
    const nextLines = parseLines(storage.getItem(storageKey), maxQuantity);
    commit(nextLines, false);
  };

  let onStorage: ((event: StorageEvent) => void) | undefined;
  if (typeof window !== "undefined") {
    onStorage = (event) => {
      if (event.key === storageKey) readStorage();
    };
    window.addEventListener("storage", onStorage);
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    add(product, quantity = 1) {
      if (!isProduct(product) || product.stock < 1) return;
      const amount = Math.max(1, Math.floor(quantity));
      const existing = findLine(product.id);
      const nextQuantity = clamp(
        (existing?.quantity ?? 0) + amount,
        1,
        Math.min(maxQuantity, product.stock),
      );
      const nextLines = existing
        ? lines.map((line) =>
            line.product.id === product.id ? { product, quantity: nextQuantity } : line,
          )
        : [...lines, { product, quantity: nextQuantity }];
      commit(nextLines);
    },

    remove(productId) {
      if (!findLine(productId)) return;
      commit(lines.filter((line) => line.product.id !== productId));
    },

    setQuantity,

    increment(productId, delta = 1) {
      const line = findLine(productId);
      if (!line) return;
      setQuantity(productId, line.quantity + delta);
    },

    clear() {
      commit([]);
    },

    has: (productId) => Boolean(findLine(productId)),
    quantityOf: (productId) => findLine(productId)?.quantity ?? 0,

    dispose() {
      listeners.clear();
      if (onStorage && typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    },
  };
}

let defaultCart: CartStore | undefined;

/** Shared cart used by the Web Components across a page. */
export function getDefaultCart(): CartStore {
  defaultCart ??= createCart();
  return defaultCart;
}

/** Replace the shared cart (handy for adapters, tests, and multi-currency apps). */
export function setDefaultCart(cart: CartStore | undefined): void {
  defaultCart = cart;
}

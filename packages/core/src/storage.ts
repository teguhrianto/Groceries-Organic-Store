import type { StorageLike } from "./types.js";

/**
 * Safely return localStorage. Returns null in SSR, private mode, or when the
 * browser blocks storage access.
 */
export function getLocalStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const probe = "__freshcery_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

/** In-memory storage for tests, SSR, and privacy-focused setups. */
export function createMemoryStorage(seed: Record<string, string> = {}): StorageLike {
  const bucket = new Map(Object.entries(seed));
  return {
    getItem: (key) => bucket.get(key) ?? null,
    setItem: (key, value) => {
      bucket.set(key, value);
    },
    removeItem: (key) => {
      bucket.delete(key);
    },
  };
}

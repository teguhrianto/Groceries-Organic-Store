export type Theme = "light" | "dark";

const STORAGE_KEY = "freshcery.theme";

/** Inline this in <head> to apply a saved theme before first paint. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("freshcery.theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}})();`;

function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** The theme currently in effect, including system preference. */
export function getResolvedTheme(): Theme {
  if (typeof document === "undefined") return "light";
  const explicit = document.documentElement.dataset.theme;
  return explicit === "light" || explicit === "dark" ? explicit : systemTheme();
}

/** Apply and persist an explicit theme. */
export function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore
  }
  document.dispatchEvent(new CustomEvent<{ theme: Theme }>("fc:theme-change", { detail: { theme } }));
}

export function toggleTheme(): Theme {
  const next: Theme = getResolvedTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}

/** Apply a stored preference on boot. No-op on the server. */
export function initTheme(): void {
  if (typeof document === "undefined") return;
  const stored = getStoredTheme();
  if (stored) document.documentElement.dataset.theme = stored;
}

export function watchSystemTheme(listener: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

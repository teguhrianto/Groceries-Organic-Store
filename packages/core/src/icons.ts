export type IconName =
  | "leaf"
  | "basket"
  | "plus"
  | "minus"
  | "close"
  | "check"
  | "star"
  | "arrow-right"
  | "truck"
  | "trash"
  | "sun"
  | "moon"
  | "menu"
  | "search"
  | "sprout"
  | "shield"
  | "link"
  | "share"
  | "user";

const paths: Record<IconName, string> = {
  leaf: '<path d="M5 19c0-8 6-14 15-15-1 9-7 15-15 15Z"/><path d="M5 21c2.5-6 7-10 13-13"/>',
  basket:
    '<path d="M5 9h14l-1.4 10.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 9Z"/><path d="M9 9 12 3l3 6"/><path d="M9.5 13v4M14.5 13v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>',
  star: '<path d="m12 2.8 2.8 5.9 6.4.9-4.7 4.5 1.2 6.4-5.7-3-5.7 3 1.2-6.4L2.8 9.6l6.4-.9L12 2.8Z"/>',
  "arrow-right": '<path d="M4 12h16M14 6l6 6-6 6"/>',
  truck:
    '<path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
  trash:
    '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
  sun:
    '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
  moon: '<path d="M20 14.2A8.4 8.4 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  sprout:
    '<path d="M12 21v-8"/><path d="M12 13C7 13 4 10 4 5c5 0 8 3 8 8Z"/><path d="M12 11c0-4 2.7-7 7-7 0 4-2.7 7-7 7Z"/>',
  shield:
    '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  link:
    '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7L11.5 6.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  share:
    '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  user:
    '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.5-6 7-6s6.2 2.2 7 6"/>',
};

const filled: IconName[] = ["star"];

/** Inline SVG icon. Framework-agnostic and dependency-free. */
export function icon(name: IconName, size = 18, className = ""): string {
  const isFilled = filled.includes(name);
  return `<svg class="fc-icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="${
    isFilled ? "currentColor" : "none"
  }" stroke="${isFilled ? "none" : "currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${
    paths[name]
  }</svg>`;
}

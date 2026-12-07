# @freshcery/tokens

One `tokens.json`, three outputs: CSS custom properties, a Tailwind v4 theme and
TypeScript helpers. Light and dark palettes included. No runtime dependencies.

## Usage

```bash
pnpm add @freshcery/tokens
```

```js
import "@freshcery/tokens/tokens.css";
```

```css
/* Tailwind v4 */
@import "tailwindcss";
@import "@freshcery/tokens/tokens.css";
@import "@freshcery/tokens/tailwind.css";
```

```ts
import { tokens, token, cssVar } from "@freshcery/tokens";
token("color.forest.600"); // "#1f5c3f"
cssVar("color.forest.600"); // "var(--fc-forest-600)"
```

## Editing

Edit `tokens.json`, then:

```bash
pnpm build
```

Generated files:

- `dist/tokens.css` — `--fc-*` variables, semantic light/dark aliases and the
  reduced-motion duration reset.
- `dist/tailwind.css` — `@theme` bridge (`forest`, `citrus`, `clay`, `sand`,
  `neutral`, semantic `page`/`panel`/`ink`/`brand`/`accent` colors, fonts,
  radii and shadows).
- `dist/index.js` and `dist/index.d.ts` — `tokens`, `flatTokens`, `token()`,
  `cssVar()`.

## Conventions

- Palette: `--fc-<palette>-<step>` (for example `--fc-forest-600`).
- Semantic: `--fc-<name>` (`--fc-bg`, `--fc-ink`, `--fc-brand`).
- Other scales: `--fc-space-6`, `--fc-font-display`, `--fc-radius-lg`,
  `--fc-shadow-md`.
- Aliases use `{path.to.token}` and are resolved at build time.

MIT licensed.

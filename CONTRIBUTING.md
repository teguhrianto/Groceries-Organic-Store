# Contributing

Thanks for helping make Freshcery UI better. This repo is a pnpm monorepo with a
framework-agnostic core and four examples.

## Setup

```bash
corepack enable
pnpm install
pnpm build:packages
pnpm dev:next
```

Node 24+ and pnpm 10+ are required.

## Workflow

1. Create a branch from `master` (or the current v2 integration branch):
   `git switch -c feat/my-change`.
2. Make the change in the smallest package that owns it.
3. Add or update tests in `packages/core/test`.
4. Run `pnpm test`, `pnpm typecheck` and the build for any touched example.
5. Open a PR with a short description and screenshots/GIFs for visual changes.

## Adding a component

1. Add the element in `packages/core/src/elements/` and reuse the render helpers
   in `markup.ts`.
2. Register it in `packages/core/src/define.ts` and export it from
   `packages/core/src/index.ts`.
3. Add styles in `packages/core/src/styles.css` using `.fc-*` class names and
   `--fc-*` tokens.
4. Add an SSR fallback renderer if the component has meaningful content.
5. Add a happy-dom test in `packages/core/test/elements.test.ts`.
6. Wrap it in the React, Vue and Astro adapters if it belongs in the public kit.
7. Document the element in the root README.

## Conventions

- TypeScript strict mode; no `any` unless unavoidable and commented.
- Every price is an integer in minor units (`650` = `$6.50`).
- Public types live in `packages/core/src/types.ts`.
- Prefer CSS custom properties and `.fc-*` classes over inline styles.
- No runtime dependencies in `@freshcery/core` or `@freshcery/tokens`.
- Keep the examples framework-native: don't turn the Astro site into React or the
  Vue site into a Web Component dump.
- Images: add the file to `assets/products` or `assets/editorial`, update
  `assets/CREDITS.md`, and run `pnpm sync:assets`.

## Commits

Use a conventional prefix: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`,
`chore:`. Keep the subject under ~72 characters.

## Pull request checklist

- [ ] Tests pass (`pnpm test`).
- [ ] Types pass (`pnpm typecheck`).
- [ ] Packages build (`pnpm build:packages`).
- [ ] Affected example builds.
- [ ] No console errors or horizontal overflow at 320, 390, 768 and 1440 px.
- [ ] Keyboard and screen-reader paths checked for interactive changes.
- [ ] Docs/README updated for behaviour or API changes.

## License

By contributing, you agree that your contributions are licensed under the MIT
License and that the original author attribution remains in derivative works.

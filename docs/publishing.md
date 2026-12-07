# Publishing `@freshcery/*` to npm

The five packages are publish-ready:

| Package | Contents |
| --- | --- |
| `@freshcery/tokens` | `dist` CSS, Tailwind theme, JS + types |
| `@freshcery/core` | `dist` JS + types |
| `@freshcery/react` | `dist` JS + types |
| `@freshcery/vue` | `dist` JS + types |
| `@freshcery/astro` | `.astro` source components |

`publishConfig.access` is `public` on every package. The examples are private and
are never published.

## Prerequisites

1. **Own the `@freshcery` scope on npm.** Either create the organization
   `freshcery` on npm or rename the packages to a scope you control. You can
   check with:
   ```bash
   npm org ls freshcery
   ```
2. **Log in on the publishing machine** (or use a CI token):
   ```bash
   npm login
   npm whoami
   ```
3. Use Node 24 and pnpm 12:
   ```bash
   corepack enable
   pnpm install
   ```

The current sandbox is **not authenticated** with npm (`npm whoami` returns
`ENEEDAUTH`), so the maintainer must run the final publish step with their own
credentials or add the `NPM_TOKEN` secret in GitHub.

## Verify the packages without publishing

```bash
pnpm build:packages
pnpm test
pnpm typecheck

# Inspect the exact tarballs npm would receive
mkdir -p /tmp/freshcery-packs
pnpm --filter @freshcery/tokens pack --pack-destination /tmp/freshcery-packs
pnpm --filter @freshcery/core pack --pack-destination /tmp/freshcery-packs
pnpm --filter @freshcery/react pack --pack-destination /tmp/freshcery-packs
pnpm --filter @freshcery/vue pack --pack-destination /tmp/freshcery-packs
pnpm --filter @freshcery/astro pack --pack-destination /tmp/freshcery-packs
tar -tzf /tmp/freshcery-packs/freshcery-core-2.0.0.tgz | head
```

Expected:

- `tokens`, `core`, `react`, `vue` contain `dist/` with `.js`, `.d.ts` and (for
  tokens/core) CSS.
- `astro` contains `src/*.astro`, `README.md`, `LICENSE` and `package.json`.
- No examples, tests, `node_modules` or build caches are included.

## Publish manually

From a clean `master` (or release) branch:

```bash
pnpm build:packages
pnpm test
pnpm typecheck
pnpm -r --filter "./packages/**" publish --access public --no-git-checks
```

pnpm publishes in dependency order (`tokens` → `core` → `react`/`vue`/`astro`)
and rewrites the `workspace:^` ranges to the published versions.

If npm asks for a one-time password:

```bash
pnpm -r --filter "./packages/**" publish --access public --no-git-checks --otp=123456
```

## Publish from CI (recommended)

The repo includes [.github/workflows/release.yml](../.github/workflows/release.yml).
On a tag push it installs, builds, typechecks, tests and publishes with
`--provenance`.

1. Create an npm **automation/granular token** with publish access to the
   `@freshcery` scope. If your account enforces 2FA for publishing, use a token
   configured to bypass 2FA or a granular token with publish permission.
2. Add it as the repository secret **`NPM_TOKEN`**.
3. Tag and push:
   ```bash
   git tag v2.0.0
   git push origin v2.0.0
   ```
4. Watch the **Release** workflow. It publishes all five packages.

Provenance requires the public repository and `id-token: write`, which the
workflow already declares.

## After publishing

Verify from a clean directory:

```bash
mkdir /tmp/freshcery-smoke && cd /tmp/freshcery-smoke
npm init -y
npm install @freshcery/core @freshcery/tokens @freshcery/react react react-dom
npm view @freshcery/core version
npm view @freshcery/core dist-tags
```

Then update the root README to replace the “not yet on npm” note with the
install command and the package versions.

## Versioning

- All five packages share the same version (`2.0.0` at the time of writing).
- Bump **major** for breaking component/cart/API changes, **minor** for new
  components/pages, **patch** for fixes.
- Publish `tokens`/`core` before dependent packages; pnpm does this for you.
- Never unpublish a version consumers may depend on. Use `npm deprecate` and a
  follow-up release instead.
- Tag the exact git commit that was published (`git tag v2.0.0`).

## What is intentionally not published

- `examples/*` — private demos.
- `scripts/` — repo-only asset sync.
- Demo images and brand assets — keep these in the repo; not part of the
  packages.
- The local `/api` order stub — it lives in the Next example, not in a package.

## Troubleshooting

| Error | Fix |
| --- | --- |
| `ENEEDAUTH` | `npm login`, or set `NODE_AUTH_TOKEN` / `NPM_TOKEN` in CI |
| `E403` scope not found | Create the `freshcery` org or rename to a scope you own |
| `E403` cannot publish over existing version | Bump versions or publish a new tag |
| `EPUBLISHCONFLICT` | The version already exists; bump |
| Missing `dist` in tarball | Run `pnpm build:packages` first |
| Provenance error | The repo must be public and the workflow needs `id-token: write` |

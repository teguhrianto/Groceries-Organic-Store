# Publishing `@freshcery/*` to npm

This repo publishes with **npm trusted publishing (OIDC)** from GitHub Actions.
There is no long-lived `NPM_TOKEN` and no 2FA-bypass token in the release path.

That matters more than usual: npm granular access tokens configured to bypass 2FA
lost sensitive account/org/package permissions on **31 July 2026**, and they are
scheduled to lose direct publish in **January 2027**. See the
[GitHub changelog](https://blog.github.com/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens/)
and npm's [trusted publishing docs](https://docs.npmjs.com/trusted-publishers/).

**Current status (8 December 2026):** `@freshcery/*@2.0.0`, `2.0.1` and `2.0.2`
are live. `2.0.4` is staged and awaiting 2FA approval; the earlier `2.0.3` stage is
superseded and can be discarded. The trusted publisher is attached with the
**`npm stage publish`** permission and has been validated by the 2.0.1 staged
release. Future releases follow the same flow: bump, tag, stage via OIDC, approve
with 2FA.

The setup has three one-time steps:

1. Create the `@freshcery` npm scope.
2. Publish version `2.0.0` once manually with interactive 2FA.
3. Attach GitHub Actions as a trusted publisher for each package.

After that, tagging `v*` **stages** the release tokenlessly through
[`.github/workflows/release.yml`](../.github/workflows/release.yml); a maintainer
approves it with 2FA before it goes live.

Steps 2 and 3 can be run as one command in your terminal:

```bash
export NPM_CONFIG_CACHE="$PWD/.npm-cache"   # optional, avoids EPERM here
pnpm publish:first
```

It builds, tests, packs all five tarballs, publishes them in dependency order
(with npm prompting for your 2FA/OTP), then attaches the trusted publisher for
each package. It skips any version that already exists, so it is safe to re-run.
It must run in an interactive terminal because npm needs a real 2FA prompt.
"Interactive" means Terminal.app, iTerm or a real shell — not an IDE "Run" pane,
a CI job, or an agent shell. If npm prints `EOTP`, press Enter to open the
browser, then approve the challenge; if it prints `E400`, see Troubleshooting.

The full manual sequence is below if you prefer to do it step by step.

## Why the first publish is manual

npm trusted publishing attaches a trust relationship to an **existing package**.
You cannot configure OIDC for a package that has never been published. The first
version needs an interactive publish (2FA/OTP), or npm's
[staged publishing](https://docs.npmjs.com/staged-publishing/) flow with a
maintainer approval. Every later release can be tokenlessly staged via OIDC and
then approved with 2FA.

## Step 1 — Create the `@freshcery` scope

Npm orgs are created on the web; the CLI only manages members of an existing org.
The current account (`teguhrianto`) does **not** own a `freshcery` scope
(`npm org ls freshcery` returns 404).

1. Go to <https://www.npmjs.com/org/create>.
2. Create the organization **`freshcery`** on the free public plan.
3. Confirm you are the owner:
   ```bash
   npm org ls freshcery
   ```
4. Make sure the packages exist before trusting them:
   ```bash
   npm view @freshcery/core version
   ```

If the name is unavailable, rename the scope (for example `@teguhrianto`) and
update the package names, imports and docs with:

```bash
rg "@freshcery" --files-with-matches
```

## Step 2 — First publish with 2FA

Log in interactively:

```bash
npm login --auth-type=web
npm whoami
```

If the current `~/.npmrc` was populated with a 2FA-bypass granular token, remove
it first (back up the file) and log in again:

```bash
cp ~/.npmrc ~/.npmrc.bak
npm logout
npm login --auth-type=web
npm whoami
```

`npm trust` cannot use a bypass-2FA token, even if `npm whoami` succeeds.

On this machine the default npm cache (`~/.npm`) has root-owned files and npm may
throw `EPERM`. A project-local cache avoids that:

```bash
export NPM_CONFIG_CACHE="$PWD/.npm-cache"
npm whoami
```

Build, verify and pack the exact tarballs (pnpm rewrites `workspace:^` ranges):

```bash
pnpm build:packages
pnpm test
pnpm typecheck

mkdir -p /tmp/freshcery-packs
for pkg in tokens core react vue astro shopify; do
  pnpm --filter "@freshcery/$pkg" pack --pack-destination /tmp/freshcery-packs
done
```

Publish in dependency order with an OTP from your authenticator:

```bash
for pkg in tokens core react vue astro shopify; do
  tarball=$(ls /tmp/freshcery-packs/freshcery-$pkg-*.tgz)
  npm publish "$tarball" --access public --otp=123456
done
```

Use a fresh OTP if the code expires between packages. If you prefer, publish each
tarball separately. The first publish is the only one that needs this.

Verify:

```bash
npm view @freshcery/tokens version
npm view @freshcery/core version
npm view @freshcery/astro version
```

New packages can take several minutes to appear even after npm returns `202
Accepted`. `publish:first` waits for all five versions to resolve before it
configures trust. If you are doing this manually, **wait until the versions
resolve before running `npm trust`** — otherwise npm returns `400 Bad Request`
because the package does not exist yet. Do not republish; it is already queued.

## Step 3 — Attach GitHub Actions as a trusted publisher

This is a sensitive package-management action, so npm requires an interactive
2FA challenge. The CLI equivalent is `npm trust` (npm ≥ 11.15 for the stage permission flag):

```bash
npm trust github @freshcery/tokens --file release.yml \
  --repo teguhrianto/Groceries-Organic-Store \
  --allow-stage-publish -y
```

Use **`--allow-stage-publish`**, not `--allow-publish`: direct `npm publish`
should not be available to the CI trust relationship. `npm trust` with these
permission flags requires npm 11.15 or newer:

```bash
npm install -g npm@11.19.1
```

The web UI equivalent is **Package → Settings → Trusted Publisher → GitHub
Actions**, with permission **`npm stage publish`**. The trust config shows
`Pending validation` until the first OIDC release is staged and approved.

Repeat for `core`, `react`, `vue`, `astro` and `shopify`, or use the helper:

```bash
pnpm trust:github
```

The helper loops every package (including `shopify`), inherits your terminal for the 2FA prompt,
and supports (requires npm 11.15+ for the stage permission flag):

```bash
NPM_TRUST_REPO=owner/repo NPM_TRUST_WORKFLOW=release.yml pnpm trust:github
pnpm trust:github --dry-run
```

Verify after each create:

```bash
npm trust list @freshcery/core
```

A successful create prints:

```text
Trust configuration created successfully for @freshcery/core
```

`No trust configurations found` means the create did not complete — not that
the list command failed.

In the npm web UI this is **Package → Settings → Trusted Publishing → GitHub
Actions**, with:

- Repository: `teguhrianto/Groceries-Organic-Store`
- Workflow filename: `release.yml`
- Environment: leave blank (the workflow does not use a GitHub environment)
- Permissions: **`npm stage publish`** only

Do this for every package. npm currently supports one trusted publisher
configuration per package. A trust config is pending until the first OIDC
release through it is staged; npm expires unvalidated configs after roughly
48 hours.

## Step 4 — Staged OIDC releases

`2.0.0` was published manually. `2.0.1` was the first staged OIDC release; it was
approved and is live. Do **not** retag versions that already exist.

For the next release, bump all five packages (for example to `2.0.4`) and commit.
The workflow is configured for staged publishing:

- `permissions.id-token: write`
- installs npm 11.19.1 (Node 24's bundled npm 11.11 predates `npm stage`)
- `pnpm build:packages`, `pnpm typecheck`, `pnpm test`
- `pnpm pack` for each package (rewrites workspace ranges)
- `npm stage publish <tarball> --access public --provenance` with **no auth token**

Tag and push:

```bash
git tag v2.0.4
git push origin v2.0.4
```

Before pushing, verify the tag points at the commit that contains the 2.0.4
bump and the stage workflow:

```bash
git show v2.0.4:packages/core/package.json | grep '"version"'
git show v2.0.4:.github/workflows/release.yml | grep "npm stage publish"
```

Both should say `2.0.4` and `npm stage publish`. A tag pointing at a pre-bump
commit makes the workflow publish the old version and fail with
`You cannot publish over the previously published versions`. Delete and
recreate the tag at the release commit.

GitHub Actions exchanges its OIDC identity for a short-lived **stage-only**
credential. The packages are not live yet; they are in npm's staging queue. No
`NPM_TOKEN` secret is required. If you previously created one, delete it.

### Approve the staged packages

`2.0.4` stage IDs from run
[47960889920](https://github.com/teguhrianto/Groceries-Organic-Store/actions/runs/47960889920):

| Package | Stage ID |
| --- | --- |
| `@freshcery/tokens` | `e2d81a6b-766f-4424-b2d3-7770a531a0a1` |
| `@freshcery/core` | `5a27117c-2206-4282-8985-5fabcabc0e45` |
| `@freshcery/react` | `0483276f-d7f6-4c9c-aa24-35a257333982` |
| `@freshcery/vue` | `bc2614ba-daa7-44a9-953d-99f95736de48` |
| `@freshcery/astro` | `2b2ecf86-3cb4-4ed9-b331-632e50688684` |

This is the proof-of-presence step and requires your 2FA:

```bash
# List staged versions; this does not require 2FA
npx --yes npm@11.19.1 stage list

# Inspect one
npx --yes npm@11.19.1 stage view <stage-id>

# Approve: prompts for 2FA
npx --yes npm@11.19.1 stage approve <stage-id>
```

Or sign in to npmjs.com → **Account → Staged Packages**, review each package and
approve it. Approve **tokens** and **core** before the dependants.

The first successful OIDC stage validates the pending trusted-publisher config.
If the config expires before it is validated, edit and re-save it on each
package.

Why `npm stage publish` and not `npm publish`? The trusted publisher has only the
`npm stage publish` permission. That is deliberate: CI can submit a release, but
a human must approve it. Direct `npm publish` is not granted to CI.

## Verify the release

```bash
npm view @freshcery/core version dist-tags repository.url
npm audit signatures
```

Check the workflow run at
<https://github.com/teguhrianto/Groceries-Organic-Store/actions/workflows/release.yml>
and download an attestation from the package version page on npm.

## Operating rules

- Never store a long-lived npm token in GitHub secrets.
- Do not create 2FA-bypass tokens for org/package administration. npm now forces
  an interactive challenge for those actions.
- Keep the workflow filename and repository in the trust config in sync. Renaming
  the file breaks publishing until the trust config is updated.
- Protect `v*` tags with a GitHub ruleset so only maintainers can trigger a
  release.
- Bump all five package versions together, stage `tokens` and `core` before
  dependants, and tag the exact commit that was staged.
- `2.0.0` was the manual first release; `2.0.1` was the first staged OIDC
  release. Never reuse an existing version.
- Use `npm deprecate` rather than unpublishing a version consumers may depend on.

## Troubleshooting

| Error | Fix |
| --- | --- |
| `ENEEDAUTH` | `npm login`, or in CI ensure `id-token: write` and a trusted publisher exists |
| `E404` on `@freshcery/*` | Create the `freshcery` org, or rename the scope |
| `E400` on `/trust` | Two causes: (1) the package is still processing — wait until `npm view @freshcery/<pkg> version` resolves; (2) the current npm auth token is a **2FA-bypass granular token**, which npm now rejects for trust/account management. Re-authenticate with `npm login --auth-type=web` (or configure trust in the npm web UI) instead of using the bypass token. |
| `npm notice ... bypass 2FA ...` during trust | Your `_authToken` is a bypass-2FA GAT. Remove it and use an interactive web login; do not create a new bypass token for trust. |
| `E403` scope not found | You are not an owner of the org |
| `npm trust` 404 | The package has not been published yet; do step 2 first |
| `EOTP` during `npm trust` | Expected: sensitive package management requires interactive 2FA. Run it in Terminal.app/iTerm, press Enter to open the browser, and approve. An IDE "Run" pane or agent shell is usually not a TTY. |
| `No trust configurations found` | The read succeeded, but no publisher is attached yet. Run the create command (`npm trust github ...`), not just `trust list`. |
| `trust list` asks for 2FA | Expected: trust configuration is a sensitive read/write. Complete the browser challenge in a real terminal; an empty list is not an error. |
| `npm token list` is empty | Granular access tokens are not listed there; it does not mean you are logged out. Check `npm whoami`. |
| 2FA prompt during `npm trust` | Expected; this is a sensitive action under the new policy |
| OIDC stage fails | Check repo, `release.yml` filename, the **`npm stage publish`** permission and that all five packages have trust configs |
| `npm stage` is an unknown command | Node's bundled npm is older than 11.15; the workflow installs npm 11.19.1 |
| Staged version needs approval | `npx --yes npm@11.19.1 stage list`, then `stage approve <stage-id>` with 2FA, or npmjs.com → Account → Staged Packages |
| Trust status stays `Pending validation` | Stage a release through the OIDC workflow before the expiry shown on npm; then approve it |
| `EPERM` on `~/.npm` | Set `NPM_CONFIG_CACHE="$PWD/.npm-cache"` or fix cache ownership |
| Provenance error | The repo must be public; workflow needs `id-token: write` |

## What is intentionally not published

- `examples/*` — private demos.
- `scripts/` — repo-only asset and publishing helpers.
- Demo images and brand assets — repo-only.
- The local `/api` order stub — it lives in the Next example, not in a package.

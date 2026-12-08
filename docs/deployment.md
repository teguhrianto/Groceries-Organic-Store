# Deployment

The Freshcery landing page is a static site in [`landing/`](../landing). It has no
build step and no runtime dependencies, so it deploys cleanly from Vercel.

**Live:**

- Landing: <https://freshcery.teguhrianto.com/>
- Docs: <https://freshcery.teguhrianto.com/docs/>
- Demo (separate Vercel project): <https://freshcery-demo.teguhrianto.com/>

## Local preview

```bash
python3 -m http.server 3000 --directory landing
# http://localhost:3000
```

## Vercel

There are two Vercel projects pointing at the same repository, each with its own
Root Directory and `vercel.json`:

| Project | Root Directory | Purpose |
| --- | --- | --- |
| `groceries-organic-store` | `landing` | Static landing page at `freshcery.teguhrianto.com` |
| `freshcery-demo` | `examples/next` | Full Next.js storefront at `freshcery-demo.teguhrianto.com` |

`landing/vercel.json` skips install/build and serves the static files.
`examples/next/vercel.json` syncs the shared images, builds the workspace
packages the Next app imports (`tokens`, `core`, `react`), then runs the real
Next build. Both `dist/` and the copied `public/{brand,products,editorial}`
folders are gitignored, so the demo cannot skip either step.

The original single project failed because it ran the full monorepo build and
then expected a `public` directory. Splitting the Root Directory is the
supported monorepo setup: each project only builds the app it serves.

Both integrations deploy production on `master` and previews for pull requests.

## Checks

```bash
curl -I https://freshcery.teguhrianto.com/
curl -I https://freshcery-demo.teguhrianto.com/
```

Both should return `200`; the landing title is
`Freshcery UI — Change the framework. Keep the storefront.`. The docs page lives at
`/docs/` inside the same static Vercel project.

## Notes

- The landing is intentionally static: no framework build, no package install,
  and no dependency on the monorepo build. This keeps previews fast and removes
  the old “No Output Directory named public” failure.
- The demo is the real `examples/next` app, including its `/api` routes and demo
  localStorage account. It is a demo environment: orders live in memory and
  authentication is not production-grade.
- The landing and demo must stay on separate Vercel projects because they have
  different Root Directories and build outputs.

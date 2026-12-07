# Deployment

The Freshcery landing page is a static site in [`landing/`](../landing). It has no
build step and no runtime dependencies, so it deploys cleanly from either
Vercel or GitHub Pages.

**Live:**

- Landing: <https://freshcery.teguhrianto.com/>
- GitHub Pages mirror: <https://teguhrianto.github.io/Groceries-Organic-Store/>
- Demo (separate project): <https://freshcery-demo.teguhrianto.com/>

## Local preview

```bash
python3 -m http.server 3000 --directory landing
# http://localhost:3000
```

## Vercel

The repository root has a [`vercel.json`](../vercel.json) that stops Vercel from
trying to build the whole monorepo:

```json
{
  "installCommand": "echo \"Freshcery landing is static; no install step required\"",
  "buildCommand": "echo \"Freshcery landing is static; no build step required\"",
  "outputDirectory": "landing"
}
```

The old project failed because it ran the full monorepo build and then expected a
`public` directory. The static landing now produces `landing/index.html`.

If the Vercel project still has dashboard overrides, clear them:

- **Root Directory:** repository root
- **Framework Preset:** Other
- **Build Command:** empty (or let `vercel.json` control it)
- **Output Directory:** empty (or `landing`)

The GitHub integration deploys a production build on `master` and a preview for
pull requests.

## GitHub Pages

The [`pages.yml`](../.github/workflows/pages.yml) workflow uploads `landing/` as
the Pages artifact. Pages is configured with **build type: workflow** (not the old
legacy branch deploy).

Live URL: <https://teguhrianto.github.io/Groceries-Organic-Store/>

The workflow runs on changes to `landing/**` or the workflow file, and can also
be run manually with **workflow_dispatch**.

## Checks

```bash
curl -I https://teguhrianto.github.io/Groceries-Organic-Store/
curl -I https://groceries-organic-store-teguh-riantos-projects.vercel.app
```

Both should return `200` and the page title
`Freshcery UI — One storefront. Every framework.`.

## Notes

- The landing is intentionally static: no framework build, no package install,
  and no dependency on the monorepo build. This keeps previews fast and removes
  the old “No Output Directory named public” failure.
- Demo storefronts under `examples/` are source examples, not separate public
  deployments.

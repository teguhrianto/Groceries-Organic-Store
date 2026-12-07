# Positioning — Freshcery UI

> Working notes for positioning the v2 rewrite. This is a strategy document, not
> a specification. The recommendation is at the top; the alternatives and the
> reasoning follow.

## TL;DR

**Category:** framework-agnostic commerce UI kit / storefront starter for organic
and farm-direct food brands.

**One-liner:** *One storefront. Every framework. Zero lock-in.*

**Positioning statement:** Freshcery UI is the framework-agnostic commerce UI kit
for organic and farm-direct brands. One token system, one accessible component
set and one headless cart work in plain HTML, React/Next.js, Vue and Astro — with
no runtime dependencies and no lock-in.

**Who it is for:** indie developers, small agencies and design engineers building
a direct-to-consumer food or farm brand who want a beautiful storefront without
committing the design and cart logic to one framework.

**What it deliberately is not:** a commerce backend, payment provider, CMS,
page builder or subscription-billing platform. It ships a generic REST
`CommerceAdapter` to integrate with Shopify, Medusa, Stripe or a custom API; the
Next demo includes a local REST stub for the complete checkout flow.

---

## The problem

Grocery and organic-store templates are a commodity. A search for "organic
grocery HTML template" returns hundreds of Bootstrap themes with the same
sections, the same stock photography and the same jQuery carousels. Most were
built before Core Web Vitals, before design tokens, and before teams routinely
moved between React, Vue and Astro.

The real pain is not "I need a hero section". It is:

1. **Design and cart logic get trapped in one framework.** A team rebuilds the
   storefront when it migrates; a design system cannot be reused across a
   marketing site and a commerce app.
2. **Templates are page dumps, not systems.** Restyling means hunting through
   duplicated HTML and overriding selectors.
3. **Accessibility and performance are afterthoughts.** Focus traps, ARIA,
   reduced motion, layout shift and dependency weight are rarely handled.
4. **The demo is not a believable store.** Lorem ipsum and "Product Title" make
   it hard to judge whether the template can become a real brand.

## Audiences

| Audience | Job to be done | What they need from us |
| --- | --- | --- |
| Indie maker / solo dev | Launch a farm-direct store in a weekend | Copy-paste components, a working cart, no backend |
| Agency / studio | Ship a custom brand without framework lock-in | Tokens, adaptable components, multiple framework examples |
| Design engineer | Keep design and code in sync | One token source, typed props, Tailwind bridge |
| Multi-framework team | Share UI between marketing and commerce | Web Components + thin adapters, no rewrite |
| Template buyer | Evaluate quality quickly | A polished, real-content demo and honest docs |

## Options considered

### Option A — Framework-agnostic commerce UI kit (recommended)

**Message:** "One storefront. Every framework. Zero lock-in."

Author the UI once as accessible, light-DOM Web Components. Put the cart in a
headless store. Use design tokens as the single source of truth. Provide thin,
typed adapters for React/Next.js, Vue and Astro, plus a vanilla path. The demo is
a real 18-product organic store.

- **Pros:** genuinely differentiated; demonstrable in four runtimes; portable;
  no runtime dependencies; speaks to a real migration pain; easy to extend with
  more adapters (Svelte, Solid).
- **Cons:** Web Components have a perception problem; SSR/hydration needs care;
  adapters add maintenance surface; "UI kit" competes with large design systems.
- **Proof needed:** one component implementation, four runnable demos, a real
  cart, measured bundle, a11y and performance receipts.

### Option B — Local-first / offline-first grocery storefront

**Message:** "Sell fresh, even offline."

IndexedDB catalogue, offline cart, PWA install, background sync, optimistic
updates. Strong for farm-box subscriptions and rural delivery.

- **Pros:** memorable; technically interesting; useful for delivery drivers and
  low-connectivity customers.
- **Cons:** the hard part is backend sync, conflicts and auth; a local-first cart
  is already part of Option A as a supporting proof point, so it does not need
  to be the headline; may narrow the audience.
- **Verdict:** keep as a future layer or a dedicated example, not the core
  positioning.

### Option C — AI-ready / agent-readable commerce template

**Message:** "The storefront agents can shop."

JSON-LD everywhere, an MCP endpoint, structured product feeds, generated copy.

- **Pros:** timely; gets attention; useful for product discovery.
- **Cons:** easy to look gimmicky; standards are moving; buyers still primarily
  need a store that converts; MCP is not a differentiator for a template.
- **Verdict:** add JSON-LD and clean structured data (already done), but do not
  build the brand on it.

### Option D — Design-system-first organic brand template

**Message:** "A complete design system for food brands."

Tokens, themes, Figma parity, typography scale, component docs.

- **Pros:** trusted; design buyers understand it; strong for agencies.
- **Cons:** crowded; Shadcn/Tailwind UI/Shoelace already own the mindshare;
  "design system" alone is not a wedge for a grocery storefront.
- **Verdict:** use the token system as proof, not as the headline.

### Option E — Vertical farm-to-door starter

**Message:** "The operating system for farm-direct grocery."

Delivery slots, subscription boxes, route planning, grower profiles, order
cut-offs.

- **Pros:** strong niche; high willingness to pay; clear ICP.
- **Cons:** needs a backend, payments, logistics and a lot more product surface;
  a UI kit cannot credibly claim this alone.
- **Verdict:** a good commercial layer or partnership later; not v2.

## Why Option A wins

- It is the only option that turns the repo's biggest weakness — a static
  Bootstrap page dump — into a distinctive strength: one design system and one
  cart that travel across frameworks.
- It is demonstrable in the repo itself. The four examples are the proof, not a
  claim.
- It keeps the door open to B (local-first), C (structured data) and E (vertical
  features) without diluting the first sentence.
- The audience is narrow enough to be credible and broad enough to matter:
  anyone building a food storefront who has not committed to a framework.

## Messaging

### Tagline

**Primary:** One storefront. Every framework. Zero lock-in.

Alternatives to test:

- Design once. Sell anywhere.
- The last grocery template you will ever migrate.
- Your storefront, not your framework's.

### Pillars and proof

| Pillar | What we say | Proof in the repo |
| --- | --- | --- |
| One UI, every runtime | The same product card, drawer and stepper run in plain HTML, React/Next.js, Vue and Astro. | Four examples import the same `@freshcery/core` components. |
| Zero lock-in | No runtime dependencies. Tokens are plain CSS variables. The cart is framework-agnostic. | `@freshcery/core` has no runtime deps; ~12 KB gzip. |
| A real design system | One JSON token file generates CSS, Tailwind v4 theme and TypeScript. Dark mode included. | `packages/tokens`, generated `tokens.css` and `tailwind.css`. |
| Local-first cart | Typed cart with persistence, stock clamping and cross-tab sync. No backend required. | `createCart`, 44 unit tests, working checkout demos. |
| Accessible by default | Focus trap, Escape, focus restore, ARIA live regions, reduced motion, keyboard-first controls. | Core components and the drawer test coverage. |
| SSR-friendly | Server-rendered fallback markup upgrades in place; no flash of empty content. | React/Vue/Astro adapters render shared fallback HTML. |
| A complete storefront | Home, shop, product, basket, checkout, journal, auth, dashboard, transactions, tracking, settings and legal pages. | The Next reference builds 44 pages, including account and tracking flows. |

### Voice

Warm, direct, a little dry. Short sentences. Farm-specific nouns. No
"revolutionise", "seamless", "next-generation" or "empower". The demo copy is
the tone guide: *"Groceries that remember the soil."*

## Competitive frame

| Alternative | Where it wins | Where Freshcery differs |
| --- | --- | --- |
| Bootstrap grocery themes | Cheap, familiar, many pages | Modern stack, tokens, real cart, framework-agnostic components |
| Tailwind UI / Shadcn | Beautiful primitives, huge ecosystem | A complete grocery vertical + cart + brand-specific compositions |
| Shoelace / Web Awesome | Mature Web Components | Commerce-specific components, cart, adapters, storefront demo |
| Medusa / Shopify starters | Real commerce backend | Framework-neutral UI layer that can sit on top of any backend |
| Hydrogen | Shopify-native, SSR-first | Works without Shopify; choose your framework and backend |

The gap: **a commerce-specific, framework-neutral UI layer with a credible
storefront demo.** That is the wedge.

## What we are not

Say this clearly on the site and in the README:

- Not a backend. There is no database, auth, payment or order management.
- Not a page builder. Components are code, not drag-and-drop.
- Not a Shopify replacement. The cart can be swapped for a platform cart.
- Not finished. The examples are references, not production deployments.
- Not a stock-photo license. Replace the demo imagery before launch.

Honesty here increases trust and pre-qualifies the right users.

## Launch plan

1. **Publish the packages** (`@freshcery/tokens`, `core`, `react`, `vue`,
   `astro`) and verify installs from a clean project.
2. **Deploy the four demos** to Vercel/Netlify with a single "one storefront,
   four frameworks" landing page. Use the same catalog and tokens in each.
3. **Write four short integration posts** (one per framework), each ending with
   the same cart and drawer screenshot.
4. **Publish a comparison page**: "Bootstrap grocery template vs. Freshcery UI",
   focused on migration cost, bundle size, a11y and tokens.
5. **Ship a starter CLI** (`create-freshcery`) that scaffolds one of the four
   examples.
6. **Add a real backend adapter** (Shopify Storefront API or Medusa) as the next
   proof point.
7. **Collect integration time** from five developers; target under 10 minutes
   from clone to a working product card.

## Metrics

- Time from clone to first custom product card: **< 10 minutes**.
- Core JS: **≤ 15 KB gzip**; CSS: **≤ 10 KB gzip**.
- Lighthouse: **100 accessibility**, **≥ 95 performance** on the Next demo.
- No horizontal overflow at 320–1440 px; no console errors.
- Adapter parity: the same feature works in all four runtimes.
- Repo → demo click-through and npm downloads after launch.

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| "Web Components are not for real apps" | Show SSR fallbacks, typed adapters and a real cart; document the trade-offs. |
| Hydration bugs | Shared fallback renderer, `useSyncExternalStore` server snapshots, Playwright flows. |
| Adapter maintenance | Keep adapters thin; the core is the single implementation. |
| Design looks like every other organic brand | Distinct Fraunces/cream/forest system, editorial copy, real farmer story; keep evolving. |
| Buyers expect a backend | Be explicit; ship a backend adapter next. |
| Npm scope not owned / publish friction | Keep packages publish-ready; document git/workspace consumption until release. |

## Decisions taken (v2.0.0)

- **Positioning:** framework-agnostic commerce UI kit, as above.
- **Publishing:** publish `@freshcery/*` publicly; release workflow and runbook
  are in [publishing.md](publishing.md).
- **First backend:** generic REST `CommerceAdapter`, with a working local stub.
  Shopify/Medusa adapters are the next step, not a v2 dependency.
- **Completeness:** the Next reference includes account, orders/tracking, journal
  and legal pages; Astro mirrors the marketing/journal/legal surface.

## Open decisions

- **License/commercial model:** MIT for the UI kit; paid starter/backend
  adapters? Keep MIT for now.
- **Name:** keep `Freshcery` as the demo brand; the package scope is
  `@freshcery`. A separate neutral package name may be better for npm; decide
  before the first publish.
- **Visual identity:** the current cream/forest/clay palette is strong; consider
  a second theme (market blue or tomato red) to show token flexibility.
- **Figma kit:** worth doing if agencies are the primary buyer.

## Next experiments

1. A 60-second screen recording of the same product card added in all four
   frameworks.
2. Landing page A/B: "framework-agnostic" vs. "never rewrite your storefront".
3. Publish `@freshcery/core` and measure install-to-first-card time with three
   developers.
4. Add Svelte as a fifth adapter; measure maintenance cost.
5. Offer a "bring your own backend" guide for the generic REST adapter.

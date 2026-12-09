# Shopify Storefront API adapter

`@freshcery/shopify` implements Freshcery's `CommerceAdapterBase` over the Shopify
Storefront API. Give it a store domain and a public Storefront token and you get
the product catalog, product pages, the local-first cart, and a hand-off to
Shopify's hosted checkout. No server, no login flow, no custom API.

> **Status:** not yet published to npm. In this repo it is the workspace package
> `packages/shopify`, used by the Next.js example.

## What works, and what does not

| Feature | Supported | Notes |
| --- | --- | --- |
| Product list and detail | Yes | `listProducts()`, `getProduct(handle)` |
| Cart | Yes | The cart stays local-first; lines are sent to Shopify at checkout |
| Checkout and payment | Yes, hosted | Redirect to Shopify's `checkoutUrl` |
| Localized prices | Yes | `country` / `language` options (`@inContext`) |
| `unit`, `farmer`, badges, notes, rating | Via mapping | Metafields, `vendor`, tags (see below) |
| Orders, order history, delivery tracking | **No** | The Storefront API cannot create or list orders |
| Customer accounts | **No** | Needs the Customer Account API (planned follow-up) |
| Search | **No** | Filter the loaded list client-side |
| Variant picker | **No** | The first available variant is used |
| Delivery time slots | **No** | Can be passed as cart attributes; informational only |

## Setup

1. In the Shopify admin, create a **Headless** sales channel or a custom app and
   generate a **Storefront API access token**. This is the *public* token and is
   safe to use in the browser.
2. Grant the token these Storefront API scopes (names as listed in Shopify's
   admin at the time of writing; confirm against the current docs):
   - `unauthenticated_read_product_listings` (products, collections)
   - `unauthenticated_read_product_tags` (tags, used for badges)
   - `unauthenticated_read_product_inventory` (only if you set `readInventory`)
   - `unauthenticated_write_checkouts` and `unauthenticated_read_checkouts`
     (creating a cart and reading its subtotal and `checkoutUrl`)
3. If you map metafields, expose each definition to the Storefront API
   (metafield definition → *Storefront access*). Unexposed metafields return
   `null` and the default is used.

## Usage

```ts
import { createShopifyAdapter } from "@freshcery/shopify";

export const commerce = createShopifyAdapter({
  domain: "my-store.myshopify.com",
  storefrontToken: "…",
  country: "GB",
  language: "EN",
  mapping: {
    category: { "fresh-veg": "vegetables", "milk-and-eggs": "dairy-eggs" },
    metafields: { unit: "custom.unit", rating: "reviews.rating", ratingCount: "reviews.rating_count" },
  },
});

const products = await commerce.listProducts();

const session = await commerce.createCheckout(
  cart.lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
);
window.location.assign(session.url);
```

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `domain` | required | `my-store.myshopify.com` (a protocol or trailing slash is tolerated) |
| `storefrontToken` | required | Public Storefront access token |
| `apiVersion` | pinned in the package (`DEFAULT_API_VERSION`) | Storefront API version; Shopify versions are dated and deprecate on a schedule |
| `country`, `language` | unset | `@inContext` for localized prices |
| `mapping` | `{}` | See *Product mapping* |
| `readInventory` | `false` | Request `quantityAvailable` for real stock. Needs the inventory scope, otherwise the query fails |
| `maxStock` | `24` | Stock reported for available products when inventory is not read |
| `maxProducts` | `500` | Upper bound for `listProducts()`; pages of 100 |
| `fetchImpl` | global `fetch` | Inject for tests or custom runtimes |

All failures are thrown as `CommerceError` (`status` `0` for network errors, the
HTTP status for 4xx/5xx, `502` for GraphQL errors, `409` when nothing in the
basket is available, `422` for cart user errors).

## Product mapping

Each Shopify product becomes one Freshcery `Product`, using its **first
available variant**. `Product.id` is that variant's id, which is also the cart key
and what is sent to Shopify as `merchandiseId`.

| Product field | Default source | Override |
| --- | --- | --- |
| `slug`, `name`, `description` | `handle`, `title`, `description` | `toProduct` |
| `priceCents`, `currency`, `compareAtCents` | variant price, converted with the currency's fraction digits; compare-at only if higher | |
| `image`, `imageAlt` | featured image | |
| `category` | first collection handle, product type or tag that equals a category id or a `mapping.category` key; otherwise `pantry` | `mapping.category` table or function |
| `unit` | metafield, else variant title (unless "Default Title"), else `each` | `mapping.metafields.unit` |
| `farmer` | `vendor` | `toProduct` |
| `badges` | tags matching a badge id; `sale` when discounted; `low-stock` when `readInventory` and stock is 1–5 | |
| `featured` | tag `featured` | |
| `rating`, `reviewCount` | metafields, else `0` / `0` (the UI hides the rating at 0 reviews) | `mapping.metafields.rating`, `.ratingCount` |
| `notes` | metafield (JSON array or one note per line) | `mapping.metafields.notes` |
| `stock` | `quantityAvailable` with `readInventory`; else `maxStock` if available, `0` if not | |

The six Freshcery categories are a closed union in v1; anything unmapped falls
back to `pantry`.

## Checkout handoff

`createCheckout(lines, { note?, attributes? })`:

1. Looks the variant ids up on Shopify. Ids that are not variant GIDs (for
   example ids left in a local cart by the REST demo) are never sent, because
   Shopify rejects the whole lookup on a malformed id. Variants that no longer
   exist or are not for sale are dropped too, and all dropped ids are returned in
   `removedProductIds`. With `readInventory`, quantities are clamped to what is
   in stock; a variant that is for sale but reports zero stock is treated as
   "continue selling" and kept.
2. Throws a `409` `CommerceError` if nothing is left (no cart is created).
3. Creates a Shopify cart and returns `{ url, subtotalCents, currency, removedProductIds? }`.

The Next example's `ShopifyCheckoutView` redirects straight away. If lines were
removed or Shopify's subtotal differs from the local cart it shows a notice and
waits for a second click.

## Using it in the Next example

```bash
cp examples/next/.env.example examples/next/.env.local
# set NEXT_PUBLIC_COMMERCE_PROVIDER=shopify, NEXT_PUBLIC_SHOPIFY_DOMAIN,
# NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN, and optionally
# NEXT_PUBLIC_STORE_CURRENCY / NEXT_PUBLIC_STORE_LOCALE (empty-basket display)
pnpm dev:next
```

In Shopify mode the shop, product, home and sitemap pages load from Shopify
(revalidated every 5 minutes), `/checkout` becomes the hosted-checkout hand-off,
and the orders, tracking and "picked for you" sections are hidden. The basket
formats totals in the currency of the products in it; `NEXT_PUBLIC_STORE_CURRENCY`
only sets the currency shown for an empty basket.

## Limitations

- No orders, tracking or accounts (Customer Account API follow-up).
- First available variant only; no variant picker.
- No search method; filter the loaded list.
- Catalogs are capped at `maxProducts` (default 500).
- Closed category union; unmapped products become `pantry`.
- Mixed-currency baskets are not supported.
- Delivery windows are informational (cart attributes), not enforced.
- Local carts are not synced to Shopify between visits; a new Shopify cart is
  created per checkout attempt.
- Product price in the page's JSON-LD assumes two fraction digits.

## Manual verification checklist

CI cannot hold a Storefront token, so verify against a Shopify development store:

- [ ] `/shop` lists the store's products; `/products/<handle>` renders
- [ ] Prices and currency in the basket match the store
- [ ] Add two items, open `/checkout`, continue: Shopify's checkout opens with both lines
- [ ] Unpublish one product in Shopify, retry: removal notice appears and there is
      no redirect; the second click continues
- [ ] With a stale REST-demo basket in localStorage, checkout drops those lines
- [ ] Account pages show no orders or tracking links

Status: **not yet run** (no development store was available when this was written).

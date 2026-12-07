import type { Metadata } from "next";
import Link from "next/link";
import {
  categories,
  getProductsByCategory,
  icon,
  searchProducts,
  paginate,
  type CategoryId,
  type Product,
} from "@freshcery/core";
import { ProductCard } from "@freshcery/react";
import { SortSelect } from "../components/SortSelect";
import { Pagination } from "../components/Pagination";

export const metadata: Metadata = {
  title: "Shop the harvest",
  description:
    "Browse organic vegetables, fruit, greens, bread, dairy and pantry staples from 38 local growers.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function sortProducts(items: Product[], sort: string): Product[] {
  const sorted = [...items];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.priceCents - b.priceCents);
    case "price-desc":
      return sorted.sort((a, b) => b.priceCents - a.priceCents);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }
}

function hrefFor(category: string, query: string, sort: string, page = 1): string {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (query) params.set("q", query);
  if (sort !== "featured") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/shop?${queryString}` : "/shop";
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedCategory = first(params.category);
  const category: CategoryId | "all" = categories.some((item) => item.id === requestedCategory)
    ? (requestedCategory as CategoryId)
    : "all";
  const query = first(params.q).trim();
  const sort = first(params.sort) || "featured";
  const requestedPage = Number(first(params.page));

  let items = query ? searchProducts(query) : getProductsByCategory(category);
  if (query && category !== "all") items = items.filter((product) => product.category === category);
  items = sortProducts(items, sort);
  const results = paginate(items, Number.isFinite(requestedPage) ? requestedPage : 1, 9);

  const activeCategory = categories.find((item) => item.id === category);

  return (
    <>
      <section className="page-hero">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Shop</span>
          </nav>
          <div className="page-hero__grid">
            <div>
              <p className="fc-eyebrow">This week&apos;s harvest</p>
              <h1 className="page-hero__title">{activeCategory ? activeCategory.name : "Every good thing"}</h1>
              <p className="fc-lede">
                {activeCategory
                  ? activeCategory.blurb
                  : "Eighteen things we would happily eat for dinner. Picked to order, never warehoused."}
              </p>
            </div>
            <div className="page-hero__art" aria-hidden="true">
              <img
                src={activeCategory?.image ?? "/editorial/vegetables-abundance.jpg"}
                alt=""
                width="1600"
                height="1067"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="shop">
        <div className="fc-container">
          <div className="shop-toolbar">
            <div className="shop-toolbar__filters">
              <Link className="fc-chip" href={hrefFor("all", query, sort)} aria-current={category === "all" ? "page" : undefined}>
                All
              </Link>
              {categories.map((item) => (
                <Link
                  key={item.id}
                  className="fc-chip"
                  href={hrefFor(item.id, query, sort)}
                  aria-current={category === item.id ? "page" : undefined}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <form className="shop-search" action="/shop" method="get">
              {category !== "all" ? <input type="hidden" name="category" value={category} /> : null}
              {sort !== "featured" ? <input type="hidden" name="sort" value={sort} /> : null}
              <label className="fc-sr-only" htmlFor="shop-search">
                Search the harvest
              </label>
              <input
                id="shop-search"
                className="fc-input"
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search tomatoes, bread, a farm…"
              />
              <button className="fc-btn" type="submit" aria-label="Search">
                <span dangerouslySetInnerHTML={{ __html: icon("search", 17) }} />
                Search
              </button>
            </form>
          </div>

          <div className="shop-meta">
            <p>
              <strong>{results.total}</strong> {results.total === 1 ? "thing" : "things"}
              {query ? (
                <>
                  {" "}matching <span className="shop-meta__query">“{query}”</span>
                </>
              ) : null}
              {results.total > 0 ? (
                <>
                  {" "}· showing {results.start}–{results.end}
                </>
              ) : null}
            </p>
            <SortSelect value={sort} category={category} query={query} />
          </div>

          {results.items.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("search", 26) }} />
              <h2>Nothing in this patch yet.</h2>
              <p>Try a different search, or browse the whole harvest.</p>
              <Link className="fc-btn" href="/shop">
                View everything
              </Link>
            </div>
          ) : (
            <>
              <div className="product-grid product-grid--shop">
                {results.items.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
              <Pagination
                page={results.page}
                pageCount={results.pageCount}
                hrefFor={(page) => hrefFor(category, query, sort, page)}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

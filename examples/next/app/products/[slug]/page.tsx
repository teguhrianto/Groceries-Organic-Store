import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  categoryName,
  discountPercent,
  formatMoney,
  formatRating,
  icon,
} from "@freshcery/core";
import { ProductCard } from "@freshcery/react";
import { loadProduct, loadProducts, loadRelated } from "../../../lib/catalog";
import { absoluteUrl } from "../../../lib/urls";
import { ProductPurchase } from "../../components/ProductPurchase";

type Params = Promise<{ slug: string }>;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await loadProducts()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return { title: "Produce not found" };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} · Freshcery`,
      description: product.description,
      images: [{ url: product.image, width: 900, height: 900, alt: product.imageAlt }],
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();

  const discount = discountPercent(product.priceCents, product.compareAtCents);
  const related = await loadRelated(product, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.image ? { image: absoluteUrl(siteUrl, product.image) } : {}),
    brand: { "@type": "Brand", name: "Freshcery" },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: (product.priceCents / 100).toFixed(2),
      priceCurrency: product.currency,
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="product-page">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop">Shop</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/shop?category=${product.category}`}>{categoryName(product.category)}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="product-detail">
            <div className="product-gallery">
              <div className="product-gallery__main">
                <img src={product.image} alt={product.imageAlt} width="900" height="900" fetchPriority="high" />
                {discount ? <span className="product-gallery__sale">−{discount}%</span> : null}
              </div>
              <div className="product-gallery__note">
                <span dangerouslySetInnerHTML={{ __html: icon("leaf", 18) }} />
                <p>
                  Grown by <strong>{product.farmer}</strong>. Harvested the morning it ships, never
                  cold-stored for weeks.
                </p>
              </div>
            </div>

            <div className="product-info">
              <div className="product-info__badges">
                <Link className="fc-chip" href={`/shop?category=${product.category}`}>
                  {categoryName(product.category)}
                </Link>
                {product.badges.slice(0, 2).map((badge) => (
                  <span className="fc-badge" key={badge}>
                    {badge === "baked-daily" ? "Baked today" : badge === "low-stock" ? "Low stock" : badge}
                  </span>
                ))}
              </div>

              <h1 className="product-info__title">{product.name}</h1>

              <div className="product-info__rating">
                {product.reviewCount > 0 ? (
                  <>
                    <span className="fc-rating">
                      <span dangerouslySetInnerHTML={{ __html: icon("star", 15) }} />
                      <strong>{formatRating(product.rating)}</strong>
                      <span>({product.reviewCount} reviews)</span>
                    </span>
                    <span className="fc-dot" aria-hidden="true">·</span>
                  </>
                ) : null}
                <span>{product.farmer}</span>
              </div>

              <div className="product-info__price">
                <span className="product-info__price-now">
                  {formatMoney(product.priceCents, product.currency)}
                </span>
                <span className="product-info__unit">{product.unit}</span>
                {product.compareAtCents ? (
                  <s>{formatMoney(product.compareAtCents, product.currency)}</s>
                ) : null}
              </div>

              <p className="product-info__desc">{product.description}</p>

              {product.notes?.length ? (
                <ul className="product-notes">
                  {product.notes.map((note) => (
                    <li key={note}>
                      <span dangerouslySetInnerHTML={{ __html: icon("check", 14) }} />
                      {note}
                    </li>
                  ))}
                </ul>
              ) : null}

              <ProductPurchase product={product} />

              <dl className="product-promises">
                <div>
                  <dt>
                    <span dangerouslySetInnerHTML={{ __html: icon("truck", 18) }} />
                    Next-day delivery
                  </dt>
                  <dd>Order before 8pm for delivery tomorrow.</dd>
                </div>
                <div>
                  <dt>
                    <span dangerouslySetInnerHTML={{ __html: icon("leaf", 18) }} />
                    Organic & seasonal
                  </dt>
                  <dd>Certified organic. Only sold when it is at its best.</dd>
                </div>
                <div>
                  <dt>
                    <span dangerouslySetInnerHTML={{ __html: icon("basket", 18) }} />
                    Returnable crates
                  </dt>
                  <dd>Leave your crate out and we will collect it next time.</dd>
                </div>
              </dl>

              <div className="product-accordions">
                <details>
                  <summary>How to store it</summary>
                  <p>
                    Keep somewhere cool and dry, away from direct sun. For leafy things, wrap in a
                    damp cloth and use within three days.
                  </p>
                </details>
                <details>
                  <summary>Where it comes from</summary>
                  <p>
                    {product.farmer} · grown using organic methods, no synthetic pesticides or
                    fertilisers. Packed at the farm and driven straight to our depot.
                  </p>
                </details>
                <details>
                  <summary>Delivery & returns</summary>
                  <p>
                    Free delivery over £60, otherwise £5.90. If anything arrives less than perfect,
                    tell us within 24 hours and we will refund or replace it — no photos required.
                  </p>
                </details>
              </div>
            </div>
          </div>

          <section className="related">
            <div className="section-head">
              <div>
                <p className="fc-eyebrow">Still hungry</p>
                <h2 className="fc-title">Goes well with</h2>
              </div>
              <Link className="text-link" href="/shop">
                Shop everything <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

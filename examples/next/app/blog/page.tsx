import type { Metadata } from "next";
import Link from "next/link";
import { icon } from "@freshcery/core";
import { NewsletterForm } from "../components/NewsletterForm";
import {
  blogCategories,
  formatPostDate,
  getFeaturedPost,
  posts,
} from "../../lib/blog";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Stories from the farms: how the 24-hour harvest works, the people growing your food, seasonal recipes and honest notes on packaging.",
};

type SearchParams = Promise<{ category?: string | string[] }>;

function categoryFrom(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && blogCategories.includes(raw) ? raw : null;
}

function categoryHref(category: string | null): string {
  return category ? `/blog?category=${encodeURIComponent(category)}` : "/blog";
}

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const category = categoryFrom(params.category);
  const featured = getFeaturedPost();
  const visible = category ? posts.filter((post) => post.category === category) : posts;
  const grid = category ? visible : visible.filter((post) => post.slug !== featured.slug);

  return (
    <>
      <section className="blog-hero">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Journal</span>
          </nav>
          <p className="fc-eyebrow">Field notes</p>
          <h1 className="blog-hero__title">
            Stories from the <em>soil.</em>
          </h1>
          <p className="fc-lede">
            How the harvest works, the people growing your food, what to cook with it and the
            occasional strong opinion about tomatoes. Written by the people doing the work.
          </p>
        </div>
      </section>

      {!category ? (
        <section className="blog-featured fc-container">
          <Link className="blog-featured__media" href={`/blog/${featured.slug}`} aria-hidden="true" tabIndex={-1}>
            <img src={featured.image} alt={featured.imageAlt} width="1600" height="1067" fetchPriority="high" />
          </Link>
          <div className="blog-featured__copy">
            <div className="blog-meta">
              <span className="blog-category">{featured.category}</span>
              <span>{formatPostDate(featured.date)}</span>
              <span>{featured.readTime} min read</span>
            </div>
            <h2>
              <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
            </h2>
            <p>{featured.excerpt}</p>
            <div className="blog-byline">
              <span className="blog-avatar" aria-hidden="true">
                {featured.author.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span>
                <strong>{featured.author.name}</strong>
                <small>{featured.author.role}</small>
              </span>
            </div>
            <Link className="fc-btn" href={`/blog/${featured.slug}`}>
              Read the story <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
            </Link>
          </div>
        </section>
      ) : null}

      <section className="blog-index fc-container">
        <div className="blog-toolbar">
          <div className="blog-categories" role="group" aria-label="Filter stories">
            <Link className="fc-chip" href={categoryHref(null)} aria-current={!category ? "page" : undefined}>
              All
            </Link>
            {blogCategories.map((item) => (
              <Link
                key={item}
                className="fc-chip"
                href={categoryHref(item)}
                aria-current={category === item ? "page" : undefined}
              >
                {item}
              </Link>
            ))}
          </div>
          <p>
            {visible.length} {visible.length === 1 ? "story" : "stories"}
          </p>
        </div>

        <div className="blog-grid">
          {grid.map((post) => (
            <article className="blog-card" key={post.slug}>
              <Link className="blog-card__media" href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
                <img src={post.image} alt={post.imageAlt} width="1600" height="1067" loading="lazy" />
              </Link>
              <div className="blog-card__body">
                <div className="blog-meta">
                  <span className="blog-category">{post.category}</span>
                  <span>{post.readTime} min</span>
                </div>
                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
                <span className="blog-card__date">{formatPostDate(post.date)}</span>
              </div>
            </article>
          ))}
        </div>

        {grid.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon" dangerouslySetInnerHTML={{ __html: icon("leaf", 26) }} />
            <h2>Nothing in this patch yet.</h2>
            <p>Try another category, or read everything we have written.</p>
            <Link className="fc-btn" href="/blog">
              All stories
            </Link>
          </div>
        ) : null}
      </section>

      <section className="newsletter-section">
        <div className="fc-container">
          <div className="newsletter">
            <div className="newsletter__copy">
              <p className="fc-eyebrow">Field notes</p>
              <h2>What is growing, once a week.</h2>
              <p>
                One email, most Fridays. The week&apos;s harvest, what to cook with it and the odd
                story from a farm. No spam, no urgency, no countdown timers.
              </p>
              <NewsletterForm />
              <p className="newsletter__tiny">Unsubscribe whenever. We will not sell your address.</p>
            </div>
            <div className="newsletter__art" aria-hidden="true">
              <img src="/editorial/vegetables-abundance.jpg" alt="" width="1600" height="1067" loading="lazy" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

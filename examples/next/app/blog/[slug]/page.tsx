import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { icon } from "@freshcery/core";
import { BlogShare } from "../../components/BlogShare";
import {
  formatPostDate,
  getPost,
  getRelatedPosts,
  posts,
} from "../../../lib/blog";

type Params = Promise<{ slug: string }>;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Story not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      authors: [post.author.name],
      images: [{ url: post.image, width: 1600, height: 1067, alt: post.imageAlt }],
    },
  };
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: `${siteUrl}${post.image}`,
    datePublished: post.date,
    author: { "@type": "Person", name: post.author.name },
    publisher: { "@type": "Organization", name: "Freshcery", logo: `${siteUrl}/brand/logo.svg` },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="article">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog">Journal</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{post.category}</span>
          </nav>

          <header className="article__header">
            <div className="blog-meta">
              <span className="blog-category">{post.category}</span>
              <span>{formatPostDate(post.date)}</span>
              <span>{post.readTime} min read</span>
            </div>
            <h1>{post.title}</h1>
            <p className="article__excerpt">{post.excerpt}</p>
            <div className="article__byline">
              <span className="blog-avatar blog-avatar--lg" aria-hidden="true">
                {post.author.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span>
                <strong>{post.author.name}</strong>
                <small>{post.author.role}</small>
              </span>
              <BlogShare title={post.title} />
            </div>
          </header>

          <figure className="article__hero">
            <img src={post.image} alt={post.imageAlt} width="1600" height="1067" fetchPriority="high" />
          </figure>

          <div className="article__body">
            <div className="article__content">
              {post.sections.map((section, index) => {
                if (section.type === "p") {
                  return <p key={index}>{section.text}</p>;
                }
                if (section.type === "h2") {
                  return <h2 key={index}>{section.text}</h2>;
                }
                if (section.type === "quote") {
                  return (
                    <blockquote key={index}>
                      <p>{section.text}</p>
                      {section.cite ? <cite>{section.cite}</cite> : null}
                    </blockquote>
                  );
                }
                if (section.type === "list") {
                  return (
                    <ul key={index}>
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <figure className="article__inline-image" key={index}>
                    <img src={section.src} alt={section.alt} loading="lazy" />
                    {section.caption ? <figcaption>{section.caption}</figcaption> : null}
                  </figure>
                );
              })}
            </div>

            <aside className="article__aside">
              <div className="article__author-card">
                <span className="blog-avatar blog-avatar--lg" aria-hidden="true">
                  {post.author.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
                <p className="fc-eyebrow">Written by</p>
                <h3>{post.author.name}</h3>
                <p>{post.author.role}</p>
                <a className="text-link text-link--small" href="mailto:hello@freshcery.example">
                  Say hello <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 15) }} />
                </a>
              </div>
              <div className="article__tags">
                <p className="fc-eyebrow">Filed under</p>
                {post.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </article>

      <section className="related-posts fc-container">
        <div className="section-head">
          <div>
            <p className="fc-eyebrow">Keep reading</p>
            <h2 className="fc-title">More from the field</h2>
          </div>
          <Link className="text-link" href="/blog">
            All stories <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
          </Link>
        </div>
        <div className="blog-grid">
          {related.map((item) => (
            <article className="blog-card" key={item.slug}>
              <Link className="blog-card__media" href={`/blog/${item.slug}`} tabIndex={-1} aria-hidden="true">
                <img src={item.image} alt={item.imageAlt} width="1600" height="1067" loading="lazy" />
              </Link>
              <div className="blog-card__body">
                <div className="blog-meta">
                  <span className="blog-category">{item.category}</span>
                  <span>{item.readTime} min</span>
                </div>
                <h3>
                  <Link href={`/blog/${item.slug}`}>{item.title}</Link>
                </h3>
                <p>{item.excerpt}</p>
                <span className="blog-card__date">{formatPostDate(item.date)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

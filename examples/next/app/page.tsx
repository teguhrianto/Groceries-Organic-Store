import Link from "next/link";
import { categories, icon, type IconName } from "@freshcery/core";
import { loadFeatured } from "../lib/catalog";
import { ProductCard } from "@freshcery/react";
import { NewsletterForm } from "./components/NewsletterForm";

const marquee = ["Farm direct", "Picked this morning", "No middlemen", "Plastic-free", "Seasonal only"];

const values: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: "leaf",
    title: "Straight from the farm",
    body: "No warehouses, no cold storage limbo. Most of what you order is still in the ground when you click buy.",
  },
  {
    icon: "sprout",
    title: "Know your grower",
    body: "Every crate carries the name of the farm and the person who grew it. You are one message away from both.",
  },
  {
    icon: "truck",
    title: "Fairer for everyone",
    body: "Growers keep 72c of every dollar — roughly three times what a supermarket supply chain leaves them.",
  },
];

const steps = [
  { number: "01", title: "Fill your basket", body: "Shop the week's harvest by category, or let the seasonal box choose for you." },
  { number: "02", title: "We harvest to order", body: "Your list reaches the growers the evening before. Nothing is picked before it is sold." },
  { number: "03", title: "At your door", body: "Packed in returnable crates and delivered within 24 hours of leaving the field." },
];

export const revalidate = 300;

export default async function HomePage() {
  const featured = await loadFeatured(4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Freshcery",
            description: "Farm-direct organic groceries delivered within 24 hours of harvest.",
            url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
            logo: "/brand/logo.svg",
          }),
        }}
      />

      <section className="hero">
        <div className="fc-container hero__grid">
          <div className="hero__copy">
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-dot" aria-hidden="true" />
              Farm-direct · organic · zero middlemen
            </p>
            <h1 className="hero__title">
              Groceries that <em>remember</em> the soil.
            </h1>
            <p className="hero__lede">
              Heirloom tomatoes still warm from the glasshouse. Eggs from hens that actually go
              outside. Bread that took a day to make. From 38 growers around the region, delivered
              within 24 hours of harvest.
            </p>
            <div className="hero__actions">
              <Link className="fc-btn fc-btn--lg" href="/shop">
                Shop the harvest <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
              </Link>
              <Link className="fc-btn fc-btn--lg fc-btn--outline" href="/about">
                Meet the growers
              </Link>
            </div>
            <dl className="hero__stats">
              <div>
                <dt>Farm to door</dt>
                <dd>24h</dd>
              </div>
              <div>
                <dt>Local growers</dt>
                <dd>38</dd>
              </div>
              <div>
                <dt>Certified organic</dt>
                <dd>100%</dd>
              </div>
            </dl>
          </div>

          <div className="hero__media">
            <div className="hero__image-frame">
              <img
                src="/editorial/hero-produce.jpg"
                alt="A wooden table covered with freshly harvested vegetables"
                width="1600"
                height="1067"
                fetchPriority="high"
              />
            </div>
            <div className="hero__sticker">
              <span className="hero__sticker-icon" dangerouslySetInnerHTML={{ __html: icon("sun", 19) }} />
              <div>
                <strong>Harvested today</strong>
                <span>In 12 baskets near you</span>
              </div>
            </div>
            <div className="hero__stamp" aria-hidden="true">
              <span>100%</span>
              <small>organic</small>
            </div>
            <p className="hero__caption">This week at Cedar Grove Farm · 6:40am</p>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <div className="marquee__row" key={copy}>
              {marquee.map((item) => (
                <span key={`${copy}-${item}`}>
                  {item}
                  <span className="marquee__leaf" dangerouslySetInnerHTML={{ __html: icon("leaf", 15) }} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="section categories">
        <div className="fc-container">
          <div className="section-head">
            <div>
              <p className="fc-eyebrow">Shop by what is good right now</p>
              <h2 className="fc-title">The weekly harvest</h2>
            </div>
            <Link className="text-link" href="/shop">
              Browse everything <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.id}`}
                className="category-card"
              >
                <img src={category.image} alt="" width="900" height="900" loading="lazy" />
                <span className="category-card__shade" aria-hidden="true" />
                <span className="category-card__content">
                  <span className="category-card__name">{category.name}</span>
                  <span className="category-card__blurb">{category.blurb}</span>
                </span>
                <span className="category-card__arrow" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon("arrow-right", 18) }} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section featured">
        <div className="fc-container">
          <div className="section-head">
            <div>
              <p className="fc-eyebrow">Picked for this week</p>
              <h2 className="fc-title">What we are eating</h2>
            </div>
            <Link className="text-link" href="/shop">
              Shop all 18 <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
            </Link>
          </div>

          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section values">
        <div className="fc-container">
          <div className="values__head">
            <p className="fc-eyebrow">Why Freshcery</p>
            <h2 className="fc-title">
              Good food should not need <em>a supply chain diagram.</em>
            </h2>
          </div>
          <div className="values__grid">
            {values.map((value) => (
              <article className="value-card" key={value.title}>
                <span className="value-card__icon" dangerouslySetInnerHTML={{ __html: icon(value.icon, 24) }} />
                <h3>{value.title}</h3>
                <p>{value.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section farmer">
        <div className="fc-container farmer__grid">
          <div className="farmer__media">
            <img
              src="/editorial/farmer-portrait.jpg"
              alt="Mateo Ríos, a grower at Solana Grove"
              width="1600"
              height="1600"
              loading="lazy"
            />
            <div className="farmer__tag">
              <span dangerouslySetInnerHTML={{ __html: icon("leaf", 15) }} />
              Solana Grove · since 1998
            </div>
          </div>
          <div className="farmer__copy">
            <p className="fc-eyebrow">Meet your grower</p>
            <blockquote>
              “If it doesn&apos;t taste like the place it grew, what are we even doing?”
            </blockquote>
            <p className="farmer__name">Mateo Ríos</p>
            <p className="farmer__role">Avocados, lemons and a very opinionated compost heap.</p>
            <p className="farmer__body">
              Mateo took over his family&apos;s coastal grove in 2004 and has been farming it
              without synthetic inputs ever since. You will find him at the Saturday market,
              usually covered in avocado leaves.
            </p>
            <Link className="text-link" href="/about">
              Read our story <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section steps">
        <div className="fc-container">
          <div className="section-head">
            <div>
              <p className="fc-eyebrow">How it works</p>
              <h2 className="fc-title">A shorter path to dinner</h2>
            </div>
          </div>
          <div className="steps__grid">
            {steps.map((step) => (
              <article className="step" key={step.number}>
                <span className="step__number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="newsletter-section">
        <div className="fc-container">
          <div className="newsletter">
            <div className="newsletter__copy">
              <p className="fc-eyebrow">Field notes</p>
              <h2>What is growing, once a week.</h2>
              <p>
                A short letter from the farms: what is peaking, what to cook with it, and the odd
                recipe from someone who knows better than us.
              </p>
              <NewsletterForm />
              <p className="newsletter__tiny">No spam. Unsubscribe whenever. One email, most Fridays.</p>
            </div>
            <div className="newsletter__art" aria-hidden="true">
              <img src="/editorial/fruit-flatlay.jpg" alt="" width="1600" height="1067" loading="lazy" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { icon } from "@freshcery/core";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Delivery, returns, packaging and account questions, answered plainly.",
};

const sections = [
  {
    id: "delivery",
    title: "Delivery",
    items: [
      {
        q: "When will my order arrive?",
        a: "Orders placed before 8pm are harvested the next morning and delivered the same day between 8am and 8pm. You choose a window at checkout and get a text when the driver is 20 minutes away.",
      },
      {
        q: "Where do you deliver?",
        a: "Within 25km of our Bristol depot. Enter your postcode at checkout and we will tell you immediately if you are inside the loop.",
      },
      {
        q: "How much is delivery?",
        a: "Free over £60. Below that it is a flat £5.90 — which is roughly what it costs us, not a hidden margin.",
      },
      {
        q: "Can I leave instructions?",
        a: "Yes. Add a note at checkout for a gate code, a safe place, or a neighbour. Our drivers read them, we promise.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & freshness",
    items: [
      {
        q: "What if something is not fresh?",
        a: "Tell us within 24 hours and we will refund or replace it. No photos, no forms, no interrogation. Produce is alive; sometimes it has a bad day.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "Until 8pm the evening before delivery. After that the growers have already picked for you, so changes get tricky.",
      },
      {
        q: "Do you substitute items?",
        a: "Never without asking. If something runs out, we email you with options before picking.",
      },
    ],
  },
  {
    id: "packaging",
    title: "Packaging",
    items: [
      {
        q: "What do you pack in?",
        a: "Returnable plastic crates, paper bags and compostable wrap where needed. Leave your empty crates out on your next delivery and we will collect them.",
      },
      {
        q: "Is it really plastic-free?",
        a: "Almost. Some delicate greens need a light compostable film. We are working on it, and we would rather tell you than pretend.",
      },
    ],
  },
  {
    id: "account",
    title: "Accounts & payment",
    items: [
      {
        q: "Do I need an account?",
        a: "No. Checkout as a guest. If you order often, an account saves your addresses and lets you reorder in two clicks.",
      },
      {
        q: "Which payments do you take?",
        a: "All major cards, Apple Pay and Google Pay. You can also pay cash on delivery within the city.",
      },
      {
        q: "Is my data safe?",
        a: "We store the minimum needed to deliver your order and never sell data. This demo storefront stores your basket in localStorage only.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">FAQ</span>
          </nav>
          <p className="fc-eyebrow">Good questions</p>
          <h1 className="page-hero__title">Everything else.</h1>
          <p className="fc-lede">
            Delivery, freshness, packaging and the small print — in plain language. Still stuck?
            Write to us; a human replies.
          </p>
        </div>
      </section>

      <section className="section faq">
        <div className="fc-container faq__layout">
          <nav className="faq__nav" aria-label="FAQ sections">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="faq__content">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="faq__section">
                <h2>{section.title}</h2>
                {section.items.map((item) => (
                  <details key={item.q} className="faq__item">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </section>
            ))}

            <div className="faq__cta">
              <span dangerouslySetInnerHTML={{ __html: icon("leaf", 24) }} />
              <div>
                <h2>Still have a question?</h2>
                <p>Email hello@freshcery.example or catch us at the Saturday market.</p>
              </div>
              <a className="fc-btn" href="mailto:hello@freshcery.example">
                Email us
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

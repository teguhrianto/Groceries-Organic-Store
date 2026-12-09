import type { Metadata } from "next";
import Link from "next/link";
import { icon, supports } from "@freshcery/core";
import { commerce } from "../../lib/commerce";
import { ContactForm } from "../components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to a human at Freshcery about an order, a delivery or a farm.",
};

const details = [
  {
    icon: "leaf" as const,
    title: "Email",
    value: "hello@freshcery.example",
    href: "mailto:hello@freshcery.example",
    note: "The fastest route. A human replies.",
  },
  {
    icon: "truck" as const,
    title: "Depot",
    value: "Unit 4, Old Market Yard, Bristol BS2",
    note: "Collections by arrangement only.",
  },
  {
    icon: "sun" as const,
    title: "Hours",
    value: "Tuesday – Saturday, 8am – 6pm",
    note: "We are at the Saturday market too.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="contact-hero">
        <div className="fc-container contact-hero__grid">
          <div>
            <p className="fc-eyebrow">Say hello</p>
            <h1 className="contact-hero__title">
              Real people, a <em>real</em> inbox.
            </h1>
            <p className="fc-lede">
              Questions about an order, a farm, or what to do with three kilos of tomatoes? We
              usually reply within a few hours. No bots, no ticket numbers you have to repeat.
            </p>
            <div className="contact-hero__links">
              <Link className="fc-btn" href="/faq">
                Read the FAQ
              </Link>
              {supports(commerce, "orders") ? (
                <Link className="fc-btn fc-btn--outline" href="/account/orders">
                  Track an order
                </Link>
              ) : null}
            </div>
          </div>
          <div className="contact-hero__art">
            <img src="/editorial/market-stall.jpg" alt="A colourful market stall" width="1600" height="1067" fetchPriority="high" />
            <p>Saturday market · 8am – 1pm</p>
          </div>
        </div>
      </section>

      <section className="contact-page fc-container">
        <div className="contact-details">
          {details.map((item) => (
            <article key={item.title} className="contact-detail">
              <span dangerouslySetInnerHTML={{ __html: icon(item.icon, 20) }} />
              <div>
                <h2>{item.title}</h2>
                {item.href ? (
                  <a href={item.href}>{item.value}</a>
                ) : (
                  <p>{item.value}</p>
                )}
                <small>{item.note}</small>
              </div>
            </article>
          ))}
        </div>

        <div className="contact-layout">
          <div>
            <p className="fc-eyebrow">Send a message</p>
            <h2 className="fc-title">What can we help with?</h2>
            <p className="contact-intro">
              Include your order number if you have one. For freshness issues, a photo helps but is
              never required.
            </p>
            <ContactForm />
          </div>
          <aside className="contact-side">
            <div className="contact-side__card">
              <p className="fc-eyebrow">Quick answers</p>
              <h3>Before you write</h3>
              <ul>
                <li>
                  <Link href="/faq#delivery">When will my order arrive?</Link>
                </li>
                <li>
                  <Link href="/faq#returns">Something arrived damaged</Link>
                </li>
                <li>
                  <Link href="/faq#packaging">How the crate return works</Link>
                </li>
                {supports(commerce, "orders") ? (
                  <li>
                    <Link href="/account/orders">Track an existing order</Link>
                  </li>
                ) : null}
              </ul>
            </div>
            <div className="contact-side__note">
              <span dangerouslySetInnerHTML={{ __html: icon("sprout", 17) }} />
              <p>
                This is a demo contact form. No message is sent and no data leaves your browser.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

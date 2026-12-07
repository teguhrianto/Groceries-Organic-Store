import type { Metadata } from "next";
import Link from "next/link";
import { icon } from "@freshcery/core";
import { NewsletterForm } from "../components/NewsletterForm";

export const metadata: Metadata = {
  title: "Our farms",
  description:
    "Meet the 38 growers behind Freshcery, how we pay them, and why we built a shorter food chain.",
};

const growers = [
  { name: "Cedar Grove Farm", crops: "Tomatoes, apples, basil", since: "2019" },
  { name: "Moss & Meadow", crops: "Eggs, greens, milk", since: "2020" },
  { name: "Solana Grove", crops: "Avocados, lemons", since: "2018" },
  { name: "Hollow Creek", crops: "Berries, cheddar", since: "2021" },
  { name: "Ember & Grain", crops: "Bread, flour", since: "2019" },
  { name: "Sunfield Collective", crops: "Roots, melons", since: "2022" },
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="fc-container about-hero__grid">
          <div>
            <p className="fc-eyebrow">Our story</p>
            <h1 className="about-hero__title">
              A shorter path from <em>soil</em> to supper.
            </h1>
            <p className="fc-lede">
              Freshcery started with a spreadsheet, a borrowed van and one uncomfortable question:
              why does food travel further than most people do? We are rebuilding the route between
              the farm and your kitchen, one crate at a time.
            </p>
            <div className="about-hero__actions">
              <Link className="fc-btn fc-btn--lg" href="/shop">
                Shop the harvest
              </Link>
              <a className="fc-btn fc-btn--lg fc-btn--outline" href="#contact">
                Talk to us
              </a>
            </div>
          </div>
          <div className="about-hero__media">
            <img
              src="/editorial/farm-rows.jpg"
              alt="Rows of crops on a hillside farm"
              width="1600"
              height="2400"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <section className="section about-stats">
        <div className="fc-container">
          <dl>
            <div>
              <dt>Local growers</dt>
              <dd>38</dd>
            </div>
            <div>
              <dt>Average farm distance</dt>
              <dd>41km</dd>
            </div>
            <div>
              <dt>Paid to growers</dt>
              <dd>72%</dd>
            </div>
            <div>
              <dt>Food waste last year</dt>
              <dd>1.8%</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section story" id="story">
        <div className="fc-container story__grid">
          <div className="story__copy">
            <p className="fc-eyebrow">Why we exist</p>
            <h2 className="fc-title">The supermarket is a marvel. It is also a very long way round.</h2>
            <p>
              A head of lettuce can change hands five times before it reaches a shelf. Every hand
              adds a day, a chill, a markup and a little less flavour. Growers get squeezed; eaters
              get produce that looks perfect and tastes like the inside of a fridge.
            </p>
            <p>
              We do it differently. Orders go to growers the night before. They pick in the morning.
              We collect, pack in returnable crates, and deliver the same day. No warehouse. No
              distribution centre. No mystery.
            </p>
            <p>
              It is not the easiest way to run a grocery business. It is the only way we have found
              that makes the food taste like it should — and pays the people who grow it properly.
            </p>
          </div>
          <div className="story__art">
            <img
              src="/editorial/harvest-box.jpg"
              alt="A colourful box of freshly harvested vegetables"
              width="1600"
              height="1103"
              loading="lazy"
            />
            <div className="story__caption">
              <span dangerouslySetInnerHTML={{ __html: icon("sprout", 17) }} />
              <p>Every crate is packed by the people who picked it.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section growers">
        <div className="fc-container">
          <div className="section-head">
            <div>
              <p className="fc-eyebrow">The people</p>
              <h2 className="fc-title">Who grows your food</h2>
            </div>
          </div>
          <div className="growers__grid">
            {growers.map((grower) => (
              <article className="grower-card" key={grower.name}>
                <span className="grower-card__leaf" dangerouslySetInnerHTML={{ __html: icon("leaf", 18) }} />
                <h3>{grower.name}</h3>
                <p>{grower.crops}</p>
                <span>Growing with us since {grower.since}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="fc-container contact__grid">
          <div>
            <p className="fc-eyebrow">Say hello</p>
            <h2 className="fc-title">Real people, a real inbox.</h2>
            <p className="fc-lede">
              Questions about an order, a farm, or what to do with three kilos of tomatoes? We
              usually reply within a few hours.
            </p>
            <ul className="contact__list">
              <li>
                <span dangerouslySetInnerHTML={{ __html: icon("leaf", 18) }} />
                <a href="mailto:hello@freshcery.example">hello@freshcery.example</a>
              </li>
              <li>
                <span dangerouslySetInnerHTML={{ __html: icon("truck", 18) }} />
                <span>Unit 4, Old Market Yard, Bristol BS2</span>
              </li>
              <li>
                <span dangerouslySetInnerHTML={{ __html: icon("sun", 18) }} />
                <span>Tuesday to Saturday, 8am – 6pm</span>
              </li>
            </ul>
          </div>
          <div className="contact__card" id="newsletter">
            <p className="fc-eyebrow">Field notes</p>
            <h3>One email, most Fridays.</h3>
            <p>
              What is growing, what to cook with it, and the odd strong opinion about tomatoes.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}

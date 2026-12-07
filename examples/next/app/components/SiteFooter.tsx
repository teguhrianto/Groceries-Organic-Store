import Link from "next/link";
import { icon } from "@freshcery/core";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "Everything" },
      { href: "/shop?category=vegetables", label: "Vegetables" },
      { href: "/shop?category=fruits", label: "Fruits" },
      { href: "/shop?category=bakery", label: "Bakery" },
    ],
  },
  {
    title: "Freshcery",
    links: [
      { href: "/about", label: "Our farms" },
      { href: "/about#story", label: "Our story" },
      { href: "/blog", label: "Journal" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq#delivery", label: "Delivery" },
      { href: "/faq#returns", label: "Returns" },
      { href: "/faq#packaging", label: "Packaging" },
      { href: "/contact", label: "Contact" },
      { href: "/account", label: "Your account" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="fc-container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" className="brand brand--light">
              <img src="/brand/logo-mark.svg" width="38" height="38" alt="" />
              <span className="brand__word">
                freshcery<span className="brand__dot">.</span>
              </span>
            </Link>
            <p>
              A shorter path from the people who grow your food to the people who eat it. Organic,
              seasonal and unapologetically fresh.
            </p>
            <p className="site-footer__note">
              <span dangerouslySetInnerHTML={{ __html: icon("sprout", 16) }} />
              B Corp pending · 1% for soil
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} className="site-footer__col" aria-label={column.title}>
              <h2>{column.title}</h2>
              {column.links.map((link) => (
                <Link key={link.label} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}

          <div className="site-footer__col site-footer__signup">
            <h2>Field notes</h2>
            <p>A short letter about what is growing, what is cooking and what is in season.</p>
            <form action="/about#newsletter" method="get" className="footer-form">
              <label className="fc-sr-only" htmlFor="footer-email">
                Email address
              </label>
              <input
                id="footer-email"
                className="fc-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                required
              />
              <button className="fc-btn" type="submit">
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} Freshcery. A demo storefront for Freshcery UI.</p>
          <div className="site-footer__legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href="https://github.com/teguhrianto/Groceries-Organic-Store">Source</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { icon } from "@freshcery/core";
import { CartBadge, ThemeToggle } from "@freshcery/react";
import { AccountMenu } from "./AccountMenu";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "Our farms" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="announce">
        <div className="fc-container announce__inner">
          <p>
            <span className="announce__pulse" aria-hidden="true" />
            Harvested this morning · free delivery over £60
          </p>
          <p className="announce__aside">38 local growers. Zero middlemen.</p>
        </div>
      </div>

      <div className="site-header__bar">
        <div className="fc-container site-header__inner">
          <Link className="brand" href="/" aria-label="Freshcery home">
            <img src="/brand/logo-mark.svg" width="34" height="34" alt="" />
            <span className="brand__word">
              freshcery<span className="brand__dot">.</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <ThemeToggle />
            <AccountMenu />
            <CartBadge label="Basket" />
            <details className="mobile-menu">
              <summary aria-label="Open menu">
                <span dangerouslySetInnerHTML={{ __html: icon("menu", 22) }} />
              </summary>
              <div className="mobile-menu__panel">
                {links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
                <Link className="fc-btn fc-btn--block" href="/shop">
                  Shop the harvest
                </Link>
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}

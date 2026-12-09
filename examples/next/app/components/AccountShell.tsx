"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { icon, supports } from "@freshcery/core";
import { useAccount } from "./AccountProvider";
import { commerce } from "../../lib/commerce";

const navItems = [
  { href: "/account", label: "Overview", icon: "sprout" as const, key: "overview" },
  { href: "/account/orders", label: "Orders & tracking", icon: "truck" as const, key: "orders" },
  { href: "/account/settings", label: "Settings", icon: "leaf" as const, key: "settings" },
];

interface AccountShellProps {
  active: "overview" | "orders" | "settings";
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
}

export function AccountShell({
  active,
  title,
  eyebrow = "Your account",
  description,
  children,
}: AccountShellProps) {
  const { status, user, logout } = useAccount();

  if (status === "loading") {
    return (
      <section className="account-page">
        <div className="fc-container">
          <div className="skeleton skeleton--panel" aria-busy="true" aria-label="Loading account" />
        </div>
      </section>
    );
  }

  if (status === "guest" || !user) {
    return (
      <section className="account-page">
        <div className="fc-container">
          <div className="account-gate">
            <span className="account-gate__icon" dangerouslySetInnerHTML={{ __html: icon("sprout", 30) }} />
            <p className="fc-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p>
              Sign in to see your deliveries, track a crate in real time and keep your details up to
              date. This demo account lives in your browser only.
            </p>
            <div className="account-gate__actions">
              <Link className="fc-btn fc-btn--lg" href="/login">
                Sign in
              </Link>
              <Link className="fc-btn fc-btn--lg fc-btn--outline" href="/register">
                Create an account
              </Link>
            </div>
            <p className="account-gate__hint">
              Demo credentials: <strong>demo@freshcery.example</strong> / any password
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="account-page">
      <div className="fc-container">
        <header className="account-hero">
          <div>
            <p className="fc-eyebrow">{eyebrow}</p>
            <h1 className="account-hero__title">{title}</h1>
            {description ? <p className="account-hero__lede">{description}</p> : null}
          </div>
          <div className="account-hero__user">
            <span className="account-avatar account-avatar--lg" aria-hidden="true">
              {user.name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join("")}
            </span>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </header>

        <div className="account-layout">
          <aside className="account-sidebar">
            <nav className="account-nav" aria-label="Account">
              {navItems
                .filter((item) => item.key !== "orders" || supports(commerce, "orders"))
                .map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={active === item.key ? "is-active" : undefined}
                  aria-current={active === item.key ? "page" : undefined}
                >
                  <span dangerouslySetInnerHTML={{ __html: icon(item.icon, 17) }} />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="account-sidebar__note">
              <span dangerouslySetInnerHTML={{ __html: icon("leaf", 16) }} />
              <p>This account is a local demo. No data leaves your browser.</p>
            </div>
            <button className="account-sidebar__signout" type="button" onClick={logout}>
              Sign out
            </button>
          </aside>

          <div className="account-content">{children}</div>
        </div>
      </div>
    </section>
  );
}

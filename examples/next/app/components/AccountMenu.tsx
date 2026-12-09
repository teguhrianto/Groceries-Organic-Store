"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { icon, showToast, supports } from "@freshcery/core";
import { useAccount } from "./AccountProvider";
import { commerce } from "../../lib/commerce";

export function AccountMenu() {
  const { status, user, logout } = useAccount();
  const router = useRouter();

  if (status === "loading") {
    return <span className="account-skeleton" aria-hidden="true" />;
  }

  if (status === "guest" || !user) {
    return (
      <div className="account-auth-links">
        <Link className="account-auth-links__signin" href="/login">
          <span dangerouslySetInnerHTML={{ __html: icon("user", 17) }} />
          <span className="account-auth-links__label">Sign in</span>
        </Link>
        <Link className="fc-btn fc-btn--sm" href="/register">
          Join
        </Link>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0] ?? "Account";

  return (
    <details className="account-menu">
      <summary className="account-menu__summary">
        <span className="account-avatar" aria-hidden="true">
          {user.name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("")}
        </span>
        <span className="account-menu__name">{firstName}</span>
        <span className="account-menu__chevron" dangerouslySetInnerHTML={{ __html: icon("arrow-right", 13) }} />
      </summary>
      <div className="account-menu__panel">
        <div className="account-menu__heading">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </div>
        <Link href="/account">
          <span dangerouslySetInnerHTML={{ __html: icon("sprout", 16) }} />
          Dashboard
        </Link>
        {supports(commerce, "orders") ? (
          <Link href="/account/orders">
            <span dangerouslySetInnerHTML={{ __html: icon("truck", 16) }} />
            Orders & tracking
          </Link>
        ) : null}
        <Link href="/account/settings">
          <span dangerouslySetInnerHTML={{ __html: icon("leaf", 16) }} />
          Settings
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            showToast("Signed out.");
            router.push("/");
          }}
        >
          <span dangerouslySetInnerHTML={{ __html: icon("close", 16) }} />
          Sign out
        </button>
      </div>
    </details>
  );
}

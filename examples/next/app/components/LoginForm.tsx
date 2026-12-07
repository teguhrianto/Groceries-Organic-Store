"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { icon, showToast } from "@freshcery/core";
import { useAccount } from "./AccountProvider";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../../lib/account";

export function LoginForm({ nextPath = "/account" }: { nextPath?: string }) {
  const { login, status, user } = useAccount();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (status === "authenticated" && user) {
    return (
      <div className="auth-signed-in">
        <span className="auth-signed-in__icon" dangerouslySetInnerHTML={{ __html: icon("check", 22) }} />
        <h2>You&apos;re already signed in.</h2>
        <p>
          Signed in as <strong>{user.email}</strong>.
        </p>
        <div className="auth-signed-in__actions">
          <Link className="fc-btn" href="/account">
            Go to dashboard
          </Link>
          <Link className="fc-btn fc-btn--outline" href="/shop">
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className="auth-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        setError(null);
        setPending(true);
        window.setTimeout(() => {
          const result = login(email, password);
          if (!result.ok) {
            const message = result.error ?? "Unable to sign in.";
            setError(message);
            showToast(message, { tone: "error" });
            setPending(false);
            return;
          }
          showToast("Signed in. Welcome back.");
          router.push(nextPath);
        }, 320);
      }}
    >
      <div className="auth-demo">
        <span dangerouslySetInnerHTML={{ __html: icon("sprout", 18) }} />
        <p>
          <strong>Demo account</strong>
          <span>
            {DEMO_EMAIL} · password <code>{DEMO_PASSWORD}</code> (any password works)
          </span>
        </p>
        <button
          type="button"
          className="auth-demo__fill"
          onClick={() => {
            setEmail(DEMO_EMAIL);
            setPassword(DEMO_PASSWORD);
          }}
        >
          Use demo
        </button>
      </div>

      <label className="fc-field">
        <span className="fc-label">Email</span>
        <input
          className="fc-input"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>

      <label className="fc-field">
        <span className="fc-label">Password</span>
        <input
          className="fc-input"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={1}
        />
      </label>

      <div className="auth-form__row">
        <label className="auth-check">
          <input type="checkbox" name="remember" defaultChecked />
          <span>Keep me signed in on this device</span>
        </label>
        <a className="auth-form__link" href="mailto:hello@freshcery.example?subject=Password%20reset">
          Forgot password?
        </a>
      </div>

      {error ? (
        <p className="auth-error" role="alert">
          {error}
        </p>
      ) : null}

      <button
        className={`fc-btn fc-btn--lg fc-btn--block${pending ? " is-loading" : ""}`}
        type="submit"
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? (
          <>
            <span className="fc-spinner" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          <>
            Sign in <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
          </>
        )}
      </button>

      <p className="auth-note">
        Demo authentication only. Passwords are never stored or checked; accounts and orders live
        in this browser&apos;s localStorage.
      </p>
    </form>
  );
}

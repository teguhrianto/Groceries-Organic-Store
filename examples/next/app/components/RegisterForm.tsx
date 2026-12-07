"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { icon, showToast } from "@freshcery/core";
import { useAccount } from "./AccountProvider";

export function RegisterForm({ nextPath = "/account" }: { nextPath?: string }) {
  const { register, status, user } = useAccount();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (status === "authenticated" && user) {
    return (
      <div className="auth-signed-in">
        <span className="auth-signed-in__icon" dangerouslySetInnerHTML={{ __html: icon("check", 22) }} />
        <h2>You already have an account.</h2>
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
        const form = new FormData(event.currentTarget);
        const password = String(form.get("password") ?? "");
        const confirm = String(form.get("confirm") ?? "");
        if (password !== confirm) {
          setError("Those passwords do not match.");
          showToast("Those passwords do not match.", { tone: "error" });
          return;
        }
        setPending(true);
        window.setTimeout(() => {
          const result = register({
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            phone: String(form.get("phone") ?? ""),
            password,
          });
          if (!result.ok) {
            const message = result.error ?? "Unable to create your account.";
            setError(message);
            showToast(message, { tone: "error" });
            setPending(false);
            return;
          }
          showToast("Account created. Welcome to Freshcery.");
          router.push(nextPath);
        }, 380);
      }}
    >
      <div className="auth-steps">
        <span>01</span>
        <p>Join once. Your details are kept in this browser for the demo.</p>
      </div>

      <label className="fc-field">
        <span className="fc-label">Full name</span>
        <input className="fc-input" name="name" autoComplete="name" required />
      </label>

      <label className="fc-field">
        <span className="fc-label">Email</span>
        <input className="fc-input" type="email" name="email" autoComplete="email" required />
      </label>

      <label className="fc-field">
        <span className="fc-label">Phone (optional)</span>
        <input className="fc-input" type="tel" name="phone" autoComplete="tel" />
      </label>

      <div className="form-grid">
        <label className="fc-field">
          <span className="fc-label">Password</span>
          <input className="fc-input" type="password" name="password" autoComplete="new-password" required minLength={6} />
        </label>
        <label className="fc-field">
          <span className="fc-label">Confirm password</span>
          <input className="fc-input" type="password" name="confirm" autoComplete="new-password" required minLength={6} />
        </label>
      </div>

      <label className="auth-check">
        <input type="checkbox" name="marketing" defaultChecked />
        <span>Send me field notes and seasonal recipes, most Fridays.</span>
      </label>

      <label className="auth-check">
        <input type="checkbox" name="terms" required />
        <span>
          I agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.
        </span>
      </label>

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
            Creating account…
          </>
        ) : (
          <>
            Create account <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 17) }} />
          </>
        )}
      </button>

      <p className="auth-note">
        Demo registration only. Passwords are not stored; use a throwaway password.
      </p>
    </form>
  );
}

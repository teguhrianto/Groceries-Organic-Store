"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { applyTheme, icon, showToast } from "@freshcery/core";
import { useCart } from "@freshcery/react";
import { useAccount } from "./AccountProvider";
import type { AccountPreferences } from "../../lib/account";

type ThemeChoice = "light" | "dark" | "system";

export function SettingsView() {
  const { user, updateProfile, logout, resetDemoData } = useAccount();
  const cart = useCart();
  const router = useRouter();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState({
    line1: user?.address.line1 ?? "",
    line2: user?.address.line2 ?? "",
    city: user?.address.city ?? "",
    postcode: user?.address.postcode ?? "",
    country: user?.address.country ?? "United Kingdom",
  });
  const [preferences, setPreferences] = useState<AccountPreferences>(
    user?.preferences ?? { newsletter: true, orderUpdates: true, sms: false },
  );
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const stored = (() => {
      try {
        return localStorage.getItem("freshcery.theme");
      } catch {
        return null;
      }
    })();
    setTheme(stored === "light" || stored === "dark" ? stored : "system");
  }, []);

  if (!user) return null;

  function chooseTheme(next: ThemeChoice) {
    setTheme(next);
    if (next === "system") {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.removeItem("freshcery.theme");
      } catch {
        // ignore
      }
    } else {
      applyTheme(next);
    }
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    window.setTimeout(() => {
      updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address,
        preferences,
      });
      setSaving(false);
      setStatus("Your details have been saved.");
      showToast("Settings saved.");
      window.setTimeout(() => setStatus(null), 3000);
    }, 360);
  }

  function reset() {
    if (
      !window.confirm(
        "Reset the demo account, orders and basket in this browser? This cannot be undone.",
      )
    ) {
      return;
    }
    resetDemoData();
    cart.clear();
    showToast("Demo data cleared.", { tone: "info" });
    router.push("/login");
  }

  return (
    <div className="settings-view">
      <form className="settings-card" onSubmit={save}>
        <div className="settings-card__head">
          <div>
            <p className="fc-eyebrow">Profile</p>
            <h2>Your details</h2>
          </div>
          <span className="settings-card__hint">Stored locally in this browser</span>
        </div>

        <div className="form-grid">
          <label className="fc-field">
            <span className="fc-label">Full name</span>
            <input
              className="fc-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label className="fc-field">
            <span className="fc-label">Email</span>
            <input className="fc-input" value={user.email} readOnly autoComplete="email" />
          </label>
          <label className="fc-field">
            <span className="fc-label">Phone</span>
            <input
              className="fc-input"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              placeholder="+44 7700 900 000"
            />
          </label>
        </div>

        <div className="settings-card__divider" />
        <p className="fc-eyebrow">Delivery address</p>
        <div className="form-grid">
          <label className="fc-field form-grid__wide">
            <span className="fc-label">Street address</span>
            <input
              className="fc-input"
              value={address.line1}
              onChange={(event) => setAddress({ ...address, line1: event.target.value })}
              autoComplete="street-address"
              required
            />
          </label>
          <label className="fc-field form-grid__wide">
            <span className="fc-label">Apartment, gate code (optional)</span>
            <input
              className="fc-input"
              value={address.line2}
              onChange={(event) => setAddress({ ...address, line2: event.target.value })}
            />
          </label>
          <label className="fc-field">
            <span className="fc-label">City</span>
            <input
              className="fc-input"
              value={address.city}
              onChange={(event) => setAddress({ ...address, city: event.target.value })}
              autoComplete="address-level2"
              required
            />
          </label>
          <label className="fc-field">
            <span className="fc-label">Postcode</span>
            <input
              className="fc-input"
              value={address.postcode}
              onChange={(event) => setAddress({ ...address, postcode: event.target.value })}
              autoComplete="postal-code"
              required
            />
          </label>
          <label className="fc-field">
            <span className="fc-label">Country</span>
            <input
              className="fc-input"
              value={address.country ?? ""}
              onChange={(event) => setAddress({ ...address, country: event.target.value })}
              autoComplete="country-name"
            />
          </label>
        </div>

        <div className="settings-card__divider" />
        <p className="fc-eyebrow">Preferences</p>
        <div className="settings-toggles">
          <label className="settings-toggle">
            <span>
              <strong>Order updates</strong>
              <small>Harvest, packing and delivery notifications.</small>
            </span>
            <input
              type="checkbox"
              checked={preferences.orderUpdates}
              onChange={(event) =>
                setPreferences({ ...preferences, orderUpdates: event.target.checked })
              }
            />
          </label>
          <label className="settings-toggle">
            <span>
              <strong>Field notes</strong>
              <small>A short letter about what is in season, most Fridays.</small>
            </span>
            <input
              type="checkbox"
              checked={preferences.newsletter}
              onChange={(event) =>
                setPreferences({ ...preferences, newsletter: event.target.checked })
              }
            />
          </label>
          <label className="settings-toggle">
            <span>
              <strong>Text messages</strong>
              <small>Driver ETA and delivery updates by SMS.</small>
            </span>
            <input
              type="checkbox"
              checked={preferences.sms}
              onChange={(event) => setPreferences({ ...preferences, sms: event.target.checked })}
            />
          </label>
        </div>

        <div className="settings-card__divider" />
        <p className="fc-eyebrow">Appearance</p>
        <div className="settings-theme" role="group" aria-label="Theme">
          {(["light", "dark", "system"] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              className={`fc-chip${theme === choice ? " is-active" : ""}`}
              aria-pressed={theme === choice}
              onClick={() => chooseTheme(choice)}
            >
              {choice === "light" ? "Light" : choice === "dark" ? "Dark" : "System"}
            </button>
          ))}
        </div>

        <div className="settings-card__actions">
          <button
            className={`fc-btn${saving ? " is-loading" : ""}`}
            type="submit"
            disabled={saving}
            aria-busy={saving}
          >
            {saving ? (
              <>
                <span className="fc-spinner" aria-hidden="true" />
                Saving…
              </>
            ) : (
              "Save changes"
            )}
          </button>
          {status ? (
            <span className="settings-status" role="status">
              <span dangerouslySetInnerHTML={{ __html: icon("check", 15) }} />
              {status}
            </span>
          ) : null}
        </div>
      </form>

      <section className="settings-card settings-card--danger">
        <div className="settings-card__head">
          <div>
            <p className="fc-eyebrow">Sign-in & data</p>
            <h2>Demo security</h2>
          </div>
        </div>
        <div className="settings-warning">
          <span dangerouslySetInnerHTML={{ __html: icon("shield", 18) }} />
          <p>
            Authentication is mocked for the template. Passwords are not stored or verified, and
            orders live in localStorage. Wire a real auth provider before accepting real accounts.
          </p>
        </div>
        <div className="settings-card__actions">
          <button
            className="fc-btn fc-btn--outline"
            type="button"
            onClick={() => {
              logout();
              showToast("Signed out.");
              router.push("/");
            }}
          >
            Sign out
          </button>
          <button className="settings-danger-button" type="button" onClick={reset}>
            Reset demo account & data
          </button>
        </div>
      </section>
    </div>
  );
}

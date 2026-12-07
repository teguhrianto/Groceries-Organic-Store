"use client";

import { useState } from "react";
import { showToast } from "@freshcery/core";
import { LoadingButton } from "./LoadingButton";

export function NewsletterForm() {
  const [joined, setJoined] = useState(false);
  const [pending, setPending] = useState(false);

  if (joined) {
    return (
      <p className="newsletter__success" role="status">
        You&apos;re on the list. Look out for the next field note.
      </p>
    );
  }

  return (
    <form
      className="newsletter__form"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        window.setTimeout(() => {
          setPending(false);
          setJoined(true);
          showToast("You're on the list. Look out for the next field note.");
        }, 450);
      }}
    >
      <label className="fc-sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="newsletter__input"
      />
      <LoadingButton
        className="fc-btn fc-btn--lg"
        type="submit"
        loading={pending}
        loadingLabel="Joining…"
      >
        Join the harvest
      </LoadingButton>
    </form>
  );
}

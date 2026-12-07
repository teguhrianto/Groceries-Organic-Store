"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [joined, setJoined] = useState(false);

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
        setJoined(true);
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
      <button className="fc-btn fc-btn--lg" type="submit">
        Join the harvest
      </button>
    </form>
  );
}

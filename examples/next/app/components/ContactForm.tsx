"use client";

import { useState } from "react";
import { icon, showToast } from "@freshcery/core";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  if (sent) {
    return (
      <div className="contact-success" role="status">
        <span className="contact-success__icon" dangerouslySetInnerHTML={{ __html: icon("check", 26) }} />
        <h3>Message received.</h3>
        <p>
          This is a demo, so no email was sent. In a real store, hello@freshcery.example would reply
          within a few hours.
        </p>
        <button className="fc-btn fc-btn--outline" type="button" onClick={() => setSent(false)}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      className="contact-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (sending) return;
        setSending(true);
        window.setTimeout(() => {
          setSending(false);
          setSent(true);
          showToast("Message received — demo only.");
        }, 550);
      }}
    >
      <div className="form-grid">
        <label className="fc-field">
          <span className="fc-label">Your name</span>
          <input className="fc-input" name="name" autoComplete="name" required />
        </label>
        <label className="fc-field">
          <span className="fc-label">Email</span>
          <input className="fc-input" type="email" name="email" autoComplete="email" required />
        </label>
        <label className="fc-field form-grid__wide">
          <span className="fc-label">What is it about?</span>
          <select className="fc-select" name="topic" defaultValue="order">
            <option value="order">An order</option>
            <option value="delivery">Delivery</option>
            <option value="produce">A product or grower</option>
            <option value="account">My account</option>
            <option value="other">Something else</option>
          </select>
        </label>
        <label className="fc-field form-grid__wide">
          <span className="fc-label">Message</span>
          <textarea
            className="fc-textarea"
            name="message"
            rows={6}
            required
            placeholder="Tell us what you need. Order numbers help if you have one."
          />
        </label>
      </div>
      <button
        className={`fc-btn fc-btn--lg${sending ? " is-loading" : ""}`}
        type="submit"
        disabled={sending}
        aria-busy={sending}
      >
        {sending ? (
          <>
            <span className="fc-spinner" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send message <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
          </>
        )}
      </button>
      <p className="contact-form__note">We usually reply within a few hours, Tuesday to Saturday.</p>
    </form>
  );
}

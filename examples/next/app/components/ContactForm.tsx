"use client";

import { useState } from "react";
import { icon, showToast } from "@freshcery/core";
import { Button, Field, Input, Select, Textarea } from "@freshcery/react";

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
        <Button variant="outline" type="button" onClick={() => setSent(false)}>
          Send another
        </Button>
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
        <Field label="Your name">
          <Input name="name" autoComplete="name" required />
        </Field>
        <Field label="Email">
          <Input type="email" name="email" autoComplete="email" required />
        </Field>
        <Field label="What is it about?" className="form-grid__wide">
          <Select name="topic" defaultValue="order">
            <option value="order">An order</option>
            <option value="delivery">Delivery</option>
            <option value="produce">A product or grower</option>
            <option value="account">My account</option>
            <option value="other">Something else</option>
          </Select>
        </Field>
        <Field label="Message" className="form-grid__wide">
          <Textarea
            name="message"
            rows={6}
            required
            placeholder="Tell us what you need. Order numbers help if you have one."
          />
        </Field>
      </div>
      <Button
        className="fc-btn--lg"
        type="submit"
        loading={sending}
        loadingLabel="Sending…"
      >
        Send message <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
      </Button>
      <p className="contact-form__note">We usually reply within a few hours, Tuesday to Saturday.</p>
    </form>
  );
}

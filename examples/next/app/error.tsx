"use client";

import Link from "next/link";
import { icon } from "@freshcery/core";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="error-page">
      <div className="fc-container">
        <div className="error-page__inner">
          <span className="error-page__mark" aria-hidden="true">!</span>
          <h1>This crate took a wrong turn.</h1>
          <p>We could not load this page. Your basket and account are still here.</p>
          <div className="error-page__actions">
            <button className="fc-btn" type="button" onClick={reset}>
              Try again <span dangerouslySetInnerHTML={{ __html: icon("arrow-right", 16) }} />
            </button>
            <Link className="fc-btn fc-btn--outline" href="/shop">Back to the shop</Link>
            <Link className="fc-btn fc-btn--outline" href="/">Home</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

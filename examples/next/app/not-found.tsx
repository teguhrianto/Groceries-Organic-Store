import Link from "next/link";
import { icon } from "@freshcery/core";

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="fc-container not-found__inner">
        <span className="not-found__icon" dangerouslySetInnerHTML={{ __html: icon("sprout", 34) }} />
        <p className="fc-eyebrow">404</p>
        <h1>This patch is empty.</h1>
        <p>The page you are looking for has been harvested, moved, or never planted.</p>
        <div className="not-found__actions">
          <Link className="fc-btn fc-btn--lg" href="/shop">
            Shop the harvest
          </Link>
          <Link className="fc-btn fc-btn--lg fc-btn--outline" href="/">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { icon, showToast } from "@freshcery/core";

export function BlogShare({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("Article link copied.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      showToast("Could not copy the link. You can copy it from the address bar.", { tone: "error" });
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        showToast("Article shared.");
      } catch {
        // dismissed
      }
    } else {
      await copy();
    }
  }

  return (
    <div className="article-share">
      <span>Share</span>
      <button type="button" className="fc-icon-btn" onClick={copy} aria-label="Copy link">
        <span dangerouslySetInnerHTML={{ __html: icon("link", 17) }} />
      </button>
      <button type="button" className="fc-icon-btn" onClick={share} aria-label="Share this article">
        <span dangerouslySetInnerHTML={{ __html: icon("share", 17) }} />
      </button>
      <span className="article-share__status" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}

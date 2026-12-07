import type { ReactNode } from "react";
import { icon } from "@freshcery/core";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  quote: string;
  quoteBy: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  quote,
  quoteBy,
  children,
  footer,
}: AuthShellProps) {
  return (
    <section className="auth-page">
      <div className="fc-container auth-grid">
        <div className="auth-panel">
          <p className="fc-eyebrow">{eyebrow}</p>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-lede">{description}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>

        <div className="auth-art">
          <img src={image} alt={imageAlt} width="1600" height="1067" fetchPriority="high" />
          <div className="auth-art__overlay">
            <span className="auth-art__leaf" dangerouslySetInnerHTML={{ __html: icon("leaf", 18) }} />
            <blockquote>{quote}</blockquote>
            <p>{quoteBy}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

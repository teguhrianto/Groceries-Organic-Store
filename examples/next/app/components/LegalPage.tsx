import Link from "next/link";
import type { LegalDocument } from "../../lib/legal";
import { icon } from "@freshcery/core";

export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{document.title}</span>
          </nav>
          <p className="fc-eyebrow">{document.eyebrow}</p>
          <h1 className="page-hero__title">{document.title}</h1>
          <p className="legal-updated">Last updated {document.updated}</p>
        </div>
      </section>

      <div className="legal-page fc-container">
        <aside className="legal-nav">
          <p className="fc-eyebrow">On this page</p>
          <nav aria-label={`${document.title} sections`}>
            {document.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>
          <div className="legal-nav__note">
            <span dangerouslySetInnerHTML={{ __html: icon("leaf", 16) }} />
            <p>Example copy. Replace with a policy reviewed for your business.</p>
          </div>
        </aside>

        <article className="legal-content">
          <p className="legal-intro">{document.intro}</p>
          {document.sections.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.items ? (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <div className="legal-contact">
            <p className="fc-eyebrow">Questions</p>
            <h2>We are a real inbox.</h2>
            <p>
              Email <a href="mailto:hello@freshcery.example">hello@freshcery.example</a> or use the{" "}
              <Link href="/contact">contact page</Link>. For a production store, add your registered
              company details here.
            </p>
          </div>
        </article>
      </div>
    </>
  );
}

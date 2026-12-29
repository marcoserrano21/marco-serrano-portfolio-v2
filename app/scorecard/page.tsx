import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import { offer, scorecard } from "@/content/offer";
import { ogImage, siteName, siteUrl, studioName } from "@/lib/site";

const title = "Honest Scorecard: Zero Clients, In Writing | Serrano Signal";
const description = `Serrano Signal numbers as of ${scorecard.asOfLabel}: 7 businesses contacted, 1 reply, 0 calls, 0 clients, $0 collected, 3 founding spots open. Updated weekly, never rounded up.`;
const url = `${siteUrl}/scorecard/`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: ogImage.url,
        width: ogImage.width,
        height: ogImage.height,
        type: ogImage.type,
        alt: ogImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: studioName, item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Scorecard", item: url },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": `${siteUrl}/#serrano-signal` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
    },
  ],
};

export default function ScorecardPage() {
  return (
    <OfferPageShell
      active="scorecard"
      smallPrint={`Numbers as of ${scorecard.asOfLabel}, ${scorecard.updatedLabel.toLowerCase()}. Concept demos are labeled concept and claim no client results. Founding spots are claimed only on signed agreement or first payment.`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="op-hero">
        <p className="op-eyebrow">Serrano Signal · Scorecard · {scorecard.asOfLabel}</p>
        <h1 className="op-h1">
          <span className="op-reveal-line" style={{ "--op-delay": "0ms" } as CSSProperties}>
            Zero clients.
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            That is the headline, not the footnote.
          </span>
        </h1>
        <p className="op-subhead">
          Most studios publish the highlight reel. Serrano Signal publishes the scoreboard while
          it is still embarrassing, dated and updated weekly, so when the numbers move you can
          see exactly when and how. No rounding up, no borrowed logos, no results that have not
          happened.
        </p>
      </header>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">The numbers, as of {scorecard.asOfLabel}</h2>
        <dl className="op-ledger">
          {scorecard.rows.map((row) => (
            <div key={row.label} className="op-ledger-row">
              <div className="op-ledger-head">
                <dt className="op-ledger-name">{row.label}</dt>
                <div className="op-ledger-price-block">
                  <span className="op-ledger-price">{row.value}</span>
                </div>
              </div>
              <dd className="op-ledger-desc">{row.note}</dd>
            </div>
          ))}
        </dl>
        <p className="op-prose">
          {scorecard.updatedLabel}. If a number has not moved, it stays printed as it is. A
          founding spot leaves this page only when a signed agreement or a first payment claims
          it, never on a maybe.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">What exists instead of client results</h2>
        <p className="op-prose">
          Seven concept demos, built before the pitch for local service businesses across
          categories, each labeled concept with sample prices where real ones were not approved.
          They prove how the work gets done. They do not prove what happened for a client,
          because there is no client yet, and this page will say so until that changes.
        </p>
        <p className="op-inline-link-row">
          <Link href="/proof/" className="op-text-link">
            See the concept proof across categories
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/promise/" className="op-text-link">
            Read the prices and written promise
          </Link>
        </p>
      </section>

      <section className="op-section op-close" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">Want to be the first number that moves?</h2>
        <p className="op-prose">
          Discovery is a preview-plus-plan, and the delivery guarantee is simple: the clickable preview is delivered within 7 days of kickoff or the second half of the Discovery fee is waived; the full sprint runs 7 to 10 days.
        </p>
        <OfferCtaPair
          primaryLabel="Start with a few questions"
          primaryHref={offer.applyHref}
          secondaryLabel="Book a 30-minute call"
          secondaryHref={offer.calendlyUrl}
          secondaryExternal={true}
          purposeLine={`Prefer email? ${offer.email} goes straight to Marco. Replies within one business day, Tuesday to Saturday.`}
        />
      </section>
    </OfferPageShell>
  );
}

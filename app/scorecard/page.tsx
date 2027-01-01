import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FoundingRiskReversal, OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import { founding, offer, scorecard, servicesWording } from "@/content/offer";
import { ogImageFor, siteName, siteUrl, studioName } from "@/lib/site";

const title = "Honest Scorecard: Zero Clients, In Writing | Serrano Signal";
const rowValue = (label: string) =>
  scorecard.rows.find((row) => row.label === label)?.value ?? "";
const description = `Serrano Signal numbers as of ${scorecard.asOfLabel}: ${rowValue("Businesses contacted")} businesses contacted, ${rowValue("Replies")} reply, ${rowValue("Calls booked")} calls, ${rowValue("Clients")} clients, ${rowValue("Collected")} collected, ${rowValue("Founding spots open")} founding spots open. Updated weekly, never rounded up.`;
const url = `${siteUrl}/scorecard/`;

const pageOg = ogImageFor("scorecard", "Serrano Signal honest scorecard: zero clients, in writing");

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
        url: pageOg.url,
        width: pageOg.width,
        height: pageOg.height,
        type: pageOg.type,
        alt: pageOg.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: pageOg.url, alt: pageOg.alt }],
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
            Zero clients,
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            in writing.
          </span>
        </h1>
        <p className="op-subhead">
          Real numbers, updated weekly. No borrowed logos. Discovery: {founding.priceLabel},
          first {founding.spots} clients.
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
          {scorecard.updatedLabel}. A founding spot leaves this page only on signed agreement or
          first payment, never on a maybe.
        </p>
        <FoundingRiskReversal heading="Zero clients is the risk. Here is how it stays small." />
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">What exists instead of client results</h2>
        <p className="op-prose">
          Seven concept demos, built before the pitch, labeled concept. Sample prices where real
          ones were not approved. They show how the work gets done, not client results.{" "}
          {servicesWording}
        </p>
        <p className="op-inline-link-row">
          <Link href="/proof/" className="op-text-link">
            See the proof page
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/promise/" className="op-text-link">
            Read the prices and written promise
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/orlando/" className="op-text-link">
            See how Discovery works in Orlando, Florida
          </Link>
        </p>
      </section>

      <section className="op-section op-close" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">Want to be the first number that moves?</h2>
        <p className="op-prose">
          Discovery is {founding.priceLabel} for the first {founding.spots} clients, then{" "}
          {founding.regularPriceLabel}, in {founding.timelineLabel}. Half to start, half on
          delivery.
        </p>
        <OfferCtaPair
          primaryLabel="Start with a few questions"
          primaryHref={offer.applyHref}
          secondaryLabel="Book a 30-minute call"
          secondaryHref={offer.calendlyUrl}
          secondaryExternal={true}
          purposeLine={`Prefer email? ${offer.email} goes straight to Marco.`}
        />
      </section>
    </OfferPageShell>
  );
}

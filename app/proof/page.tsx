import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FoundingRiskReversal, OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import { founding, offer } from "@/content/offer";
import { getProject } from "@/content/projects";
import { ogImageFor, siteName, siteUrl, studioName } from "@/lib/site";

// Non-salon demos first (detailing, cleaning, martial arts, then salons)
// so varied proof leads, salons do not carry the page.
const categoryRank = (area: string) =>
  /detailing/i.test(area) ? 0 : /cleaning/i.test(area) ? 1 : /jiu-jitsu/i.test(area) ? 2 : 3;
const conceptDemos = [...(getProject("spec-demos")?.demos ?? [])].sort(
  (a, b) => categoryRank(a.area) - categoryRank(b.area),
);

const title = "Concept Proof Across Categories | Serrano Signal, Orlando";
const description =
  "Seven concept demos, labeled concept: detailing, house cleaning, Brazilian Jiu-Jitsu, and salons. Websites, marketing, and numbers, with no client results claimed.";
const url = `${siteUrl}/proof/`;

const pageOg = ogImageFor("proof", "Serrano Signal proof: seven concept demos, labeled concept");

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
        { "@type": "ListItem", position: 2, name: "Proof", item: url },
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

export default function ProofPage() {
  return (
    <OfferPageShell
      active="proof"
      smallPrint="Concept demos are labeled concept, built before the pitch. Sample prices inside demos are placeholders until a client approves real ones. No client results are claimed on this page."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="op-hero">
        <p className="op-eyebrow">Serrano Signal · Proof · December 28, 2026</p>
        <h1 className="op-h1">
          <span className="op-reveal-line" style={{ "--op-delay": "0ms" } as CSSProperties}>
            Seven businesses.
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            Same stuck step.
          </span>
        </h1>
        <p className="op-subhead">
          Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow. Discovery {founding.priceLabel}, first {founding.spots} clients.
        </p>
      </header>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">Concept demos, labeled concept</h2>
        <p className="op-prose">
          Built before the pitch, around real published services. Under each name: what we found,
          then the concept fix. Open one and try it yourself.
        </p>
        <ul className="op-demo-list">
          {conceptDemos.map((demo) => (
            <li key={demo.href} className="op-demo-row">
              <div className="op-demo-meta">
                <span className="op-demo-name">{demo.name}</span>
                <span className="op-demo-area">{demo.area}</span>
                <span className="op-demo-area">Found: {demo.friction}</span>
                <span className="op-demo-area">Concept fix: {demo.fix}</span>
              </div>
              <div className="op-demo-actions">
                <span className="op-demo-label">Concept</span>
                <a
                  href={demo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${demo.name} concept demo`}
                  className="op-demo-link"
                >
                  Open demo <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="op-inline-link-row">
          <Link href="/work/spec-demos/" className="op-text-link">
            Read the full concept demos breakdown
          </Link>
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">For makers and creators</h2>
        <p className="op-prose">
          Shipped, not concepts: RealCost turns a price into hours of your life, exact wage
          stays on your device. Locked-In is an offline daily focus app. Both live, no account
          needed. That is the bar for maker and creator work: one clear page, finished in taps.
        </p>
        <p className="op-inline-link-row">
          <Link href="/work/realcost/" className="op-text-link">See RealCost</Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/work/locked-in/" className="op-text-link">See Locked-In</Link>
        </p>
        <p className="op-prose">
          Concept example, sample only, not a client: a handmade shop where prices, shipping,
          and custom orders hide in DMs. Concept fix: one clear product page, price and shipping
          up front, custom order in two taps. Same Discovery, built around your real products.
        </p>
        <p className="op-inline-link-row">
          <Link href="/apply/" className="op-text-link">Start a brief for your shop</Link>
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">What this proof does not claim</h2>
        <p className="op-prose">
          Concepts, not clients. No bookings, revenue, rankings, or testimonials claimed. Current
          numbers live on the scorecard, updated weekly.
        </p>
        <p className="op-inline-link-row">
          <Link href="/scorecard/" className="op-text-link">
            See the honest scorecard
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/orlando/" className="op-text-link">
            See how Discovery works for Orlando businesses
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/promise/#partner" className="op-text-link">
            Agency or designer? See overflow help
          </Link>
        </p>
      </section>

      <section className="op-section op-close" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">Your business could be next.</h2>
        <p className="op-prose">
          Discovery is {founding.priceLabel} for the first {founding.spots} clients, then{" "}
          {founding.regularPriceLabel}, in {founding.timelineLabel}. You see a clickable fix
          built around your real services.
        </p>
        <FoundingRiskReversal heading="Small start, in writing." />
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

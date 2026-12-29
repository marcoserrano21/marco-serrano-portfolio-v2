import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import { offer } from "@/content/offer";
import { getProject } from "@/content/projects";
import { ogImage, siteName, siteUrl, studioName } from "@/lib/site";

// Non-salon demos first (detailing, cleaning, martial arts, then salons):
// generalist proof leads, salons do not carry the page.
const categoryRank = (area: string) =>
  /detailing/i.test(area) ? 0 : /cleaning/i.test(area) ? 1 : /jiu-jitsu/i.test(area) ? 2 : 3;
const conceptDemos = [...(getProject("spec-demos")?.demos ?? [])].sort(
  (a, b) => categoryRank(a.area) - categoryRank(b.area),
);
const categories = "mobile detailing, house cleaning, Brazilian Jiu-Jitsu, and salons";

const title = "Concept Proof Across Categories | Serrano Signal, Orlando";
const description =
  "Seven concept demos for local service businesses, labeled concept: mobile detailing, house cleaning, Brazilian Jiu-Jitsu, and salons. Generalist proof of how Serrano Signal rebuilds booking flows, with no client results claimed.";
const url = `${siteUrl}/proof/`;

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
            One booking problem,
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            seven different businesses.
          </span>
        </h1>
        <p className="op-subhead">
          Serrano Signal is a generalist studio for local service businesses with booking
          friction, based in Orlando, Florida, and working remote across the United States. The
          proof below crosses categories on purpose: {categories}. Different trades, same leak,
          customers hesitating where the booking path should be obvious.
        </p>
      </header>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">Concept demos, labeled concept</h2>
        <p className="op-prose">
          Each demo was built before the pitch, around the business and its real services where
          they were published. The leak under each name is quoted from what we found on their
          site, placeholder text and all. Open one and try to book. That thirty-second test is
          the whole argument.
        </p>
        <ul className="op-demo-list">
          {conceptDemos.map((demo) => (
            <li key={demo.href} className="op-demo-row">
              <div className="op-demo-meta">
                <span className="op-demo-name">{demo.name}</span>
                <span className="op-demo-area">{demo.area}</span>
                <span className="op-demo-area">
                  What we found on their site: {demo.friction}
                </span>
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
        <h2 className="op-h2">What this proof does not claim</h2>
        <p className="op-prose">
          These are concepts, not clients. No bookings, revenue, rankings, or testimonials are
          claimed from them. The current business numbers, including zero clients, live on the
          scorecard and update weekly.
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
      </section>

      <section className="op-section op-close" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">Your booking flow could be the next one.</h2>
        <p className="op-prose">
          Discovery is a preview-plus-plan built around your real services. The clickable preview is delivered within 7 days of kickoff or the second half of the Discovery fee is waived; the full sprint runs 7 to 10 days.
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

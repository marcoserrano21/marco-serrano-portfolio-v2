import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { founding, offer } from "@/content/offer";
import { ogImage, siteName, siteUrl, studioName } from "@/lib/site";

// Sample Discovery teardown. The business below is fictional and every
// observation is illustrative, so a prospect can see the shape of the
// deliverable before paying for one. No client results are claimed here:
// the expected measures are what a real sprint would baseline and watch,
// not numbers anyone has hit.
const shortTitle = "Sample Discovery teardown";
const title = `${shortTitle} | Marco Serrano`;
const description =
  "A sample Serrano Signal Discovery teardown for a fictional home-cleaning business: the bottleneck, a marketing audit, a clickable working preview of the key fix, and what to measure. Founding Client Discovery: $400 (regular $600, first 3 clients), 7 to 10 days.";
const url = `${siteUrl}/teardown/`;

export const metadata: Metadata = {
  title: shortTitle,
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
        { "@type": "ListItem", position: 2, name: "Sample Discovery teardown", item: url },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
    },
  ],
};

const deliverables = [
  "A one-page bottleneck and funnel leak map: where the flow leaks, in the order it costs you most, with the evidence behind each call.",
  "A marketing audit with a local SEO check: Google profile, reviews, and service-area presence. A check, not a ranking or traffic promise.",
  "A data snapshot where the numbers are visible, plus 3 ranked growth moves in the order I would do them.",
  "A prioritized fix list split into do-now, do-next, and skip, with rough effort for each.",
  "A clickable working preview of the key fix, one core flow with sample data labeled. A preview you can click, not a finished rebuild.",
  "A measurement plan, a recorded screen walkthrough checked for smooth playback, and the written teardown, yours either way. Marco runs the walkthrough call himself.",
];

export default function TeardownPage() {
  return (
    <main className="mesh min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav className="glass sticky top-0 z-30">
        <div className="mx-auto flex min-h-[72px] max-w-5xl items-center justify-between px-4">
          <Link href="/" className="min-h-11 py-3 font-semibold">
            ‹ Back to portfolio
          </Link>
          <span className="text-sm text-[var(--muted)]">Sample teardown</span>
        </div>
      </nav>

      <article className="case-study mx-auto max-w-[760px] px-5 pt-16">
        <header className="case-header">
          <p className="case-kicker">Sample Discovery teardown · fictional business</p>
          <h1>What a Discovery teardown looks like</h1>
          <p className="case-lede">
            This is a sample, built on a fictional Orlando home-cleaning company so you can see the
            deliverable before you buy one. The business, the observations, and the numbers to watch
            are illustrative. No client results are claimed anywhere on this page.
          </p>
          <div className="case-meta-row">
            <div className="case-tags">
              <span>Sample business</span>
              <span>Discovery {founding.timelineLabel}</span>
              <span>
                Founding Client Discovery: {founding.priceLabel} (regular {founding.regularPriceLabel}, first{" "}
                {founding.spots} clients)
              </span>
            </div>
            <a
              className="case-live-btn"
              href={offer.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book 30 minutes ↗
            </a>
          </div>
        </header>

        <section>
          <h2>The sample business</h2>
          <p>
            Sample: a two-person home-cleaning company taking quote requests through Instagram DMs,
            texts, and a contact form nobody checks until the evening. Jobs come from referrals, so
            the owner assumes the flow works. This teardown is what Discovery would hand back for a
            business shaped like that. Yours would start from your actual flow, not this sample.
          </p>
        </section>

        <section>
          <h2>The bottleneck (sample)</h2>
          <p>
            In this sample, the bottleneck is the quote request itself. A prospect has to describe
            their home from scratch, gets no starting-price range, and waits hours for a reply the
            owner types between jobs. Every step puts extra work on the customer, and the slowest
            reply usually loses to whoever answered first. One flow, one leak, named before any
            redesign talk.
          </p>
        </section>

        <section>
          <h2>The evidence I would check (sample)</h2>
          <p>
            A real teardown shows its work. For this sample business I would check: how many quote
            requests arrive each week and through which channel, how long the first reply actually
            takes, where prospects stop replying, what information is missing from most requests,
            and whether the contact form confirms anything after submit. Each finding in the
            deliverable points at the message thread, screen, or count it came from. Sample
            observations here are illustrative, not measured from a real company.
          </p>
        </section>

        <section>
          <h2>The fix (sample)</h2>
          <p>
            For the sample business, the fix list would lead with a short quote form that asks the
            five things the owner always asks anyway (home size, bathrooms, frequency, neighborhood,
            preferred days), shows a starting-price range before submit, confirms instantly, and
            drops every request into one list with the reply template attached. The DM and text
            paths stay, but they point at the form. Nothing here needs a new brand or a bigger
            website first.
          </p>
        </section>

        <section>
          <h2>What we would measure (sample)</h2>
          <p>
            No promised percentages. A real sprint records the starting numbers first, then watches
            the same numbers after the fix: quote requests completed per week, typical time to first
            reply, and how many requests turn into booked first cleans. If those do not move, the
            teardown says what to try next instead of declaring victory. This sample claims no
            results, because the sample business does not exist.
          </p>
        </section>

        <section className="case-wide">
          <h2>What you get in {founding.timelineLabel}</h2>
          <div className="case-decisions">
            {deliverables.map((item, index) => (
              <div key={item} className="case-decision">
                <strong>{`0${index + 1}`}</strong>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Price, in the open</h2>
          <p>
            Founding Client Discovery: {founding.priceLabel} (regular {founding.regularPriceLabel}, first{" "}
            {founding.spots} clients). Same sprint, same {founding.timelineLabel} timeline.{" "}
            {offer.terms.paymentSummary} {offer.terms.revisionLabel}, plus{" "}
            {offer.terms.bugFixLabel.toLowerCase()}. Discovery also carries the{" "}
            {offer.terms.upgradeCreditLabel} if we keep going into Design.
          </p>
        </section>

        <section id="brief">
          <h2>Start with your flow, not the sample</h2>
          <p>
            Want one built for your business? Start with Discovery, {founding.priceLabel} for the first{" "}
            {founding.spots} clients. Send the brief below with the flow that wastes your time, or
            book 30 minutes and walk Marco through it live.{" "}
            {offer.availability.summary}
          </p>
          <div className="teardown-brief">
            <ContactForm />
          </div>
        </section>

        <div className="case-actions">
          <a
            className="lime-chip-btn inline-flex items-center justify-center"
            href={offer.calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book 30 minutes ↗
          </a>
          <Link href="/" className="case-secondary-btn">
            Back to portfolio
          </Link>
        </div>
      </article>
    </main>
  );
}

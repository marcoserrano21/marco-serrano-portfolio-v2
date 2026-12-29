import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  OfferCtaPair,
  OfferFaqList,
  OfferPageShell,
  type OfferFaqItem,
} from "@/components/OfferPageShell";
import { founding, getSprint, offer, threeDoors } from "@/content/offer";
import { getProject } from "@/content/projects";
import { ogImage, siteName, siteUrl, studioName } from "@/lib/site";

const discovery = getSprint("discovery");
const design = getSprint("design");
const launch = getSprint("launch");
const specDemosProject = getProject("spec-demos");
// Non-salon demos first (detailing, cleaning, martial arts, then salons) so
// the generalist proof leads and the hero image is a detailing concept.
const categoryRank = (area: string) =>
  /detailing/i.test(area) ? 0 : /cleaning/i.test(area) ? 1 : /jiu-jitsu/i.test(area) ? 2 : 3;
const conceptDemos = [...(specDemosProject?.demos ?? [])].sort(
  (a, b) => categoryRank(a.area) - categoryRank(b.area),
);
const heroDemo = conceptDemos[0];
const heroCaption = heroDemo
  ? `Concept demo: ${heroDemo.visual.caption.replace(
      /^Real screenshot of the speculative concept demo for\s+/i,
      "",
    )}`
  : "";

const title = "Web Design & Booking Fixes for Orlando Small Businesses | Marco Serrano";
const description = `Orlando UI/UX and digital marketing for small businesses. Start with Discovery: an audit, a marketing check, and a clickable preview of the fix in ${discovery.timelineLabel}. You own the site, domain, and source.`;
const url = `${siteUrl}/orlando/`;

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

const orlandoFaqs: ReadonlyArray<OfferFaqItem> = [
  {
    question: "Do I own my website?",
    answer:
      "Yes. At Launch it deploys to hosting you own, your domain, source files handed over. If you leave, it stays yours.",
  },
  {
    question: "What if I just want the audit?",
    answer:
      "That is Discovery, a preview-plus-plan: clickable preview and prioritized plan included, no obligation after. The clickable preview is delivered within 7 days of kickoff or the second half of the Discovery fee is waived; the full sprint runs 7 to 10 days.",
  },
  {
    question: "Do you promise more bookings?",
    answer:
      "No. Nobody honest can. I promise a working preview, a ranked plan, and numbers we can both check.",
  },
  {
    question: "Where are you?",
    answer:
      "Orlando, Florida. Remote works too. Calls Sundays and Mondays, plus Tuesday to Saturday after 8 PM ET, by appointment. Marco replies within one business day, Tuesday to Saturday.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: studioName, item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Orlando", item: url },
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
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: orlandoFaqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

const leaks = [
  "Prices or hours are missing, so people call, DM, or leave instead of booking.",
  "The booking button exists, but it is buried, broken on phones, or sends people in a circle.",
  "Your Google profile, Instagram, and website each say something different, so nobody is sure what is true.",
];

const steps = [
  {
    num: "01",
    lead: "We talk.",
    body: "Thirty minutes, your business, how customers find you, where they hesitate. No pitch, just questions.",
  },
  {
    num: "02",
    lead: "I audit and build.",
    body: "One flow, plus a marketing check: Google profile, reviews, where each channel leaks, three ranked growth moves. Then a clickable preview of the key fix, on your real services and prices where you approve them.",
  },
  {
    num: "03",
    lead: "You decide.",
    body: `You get the preview, a recorded walkthrough, and a prioritized fix plan in ${discovery.timelineLabel}. Keep going, or stop there. The plan is yours either way.`,
  },
];

export default function OrlandoPage() {
  return (
    <OfferPageShell
      active="orlando"
      smallPrint="Serrano Signal is Marco Serrano's studio for UI/UX, product, and digital marketing. Concept demos are labeled concept. Sample prices inside demos are placeholders until a client approves real ones."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="op-hero">
        <p className="op-eyebrow">Serrano Signal · Orlando</p>
        <h1 className="op-h1">
          <span className="op-reveal-line" style={{ "--op-delay": "0ms" } as CSSProperties}>
            Orlando is trying to book you.
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            Your website is talking them out of it.
          </span>
        </h1>
        <p className="op-subhead">
          I am Marco Serrano. I run Serrano Signal. I find where people hesitate on your site or
          booking flow, then I build you a clickable preview of the fix before you commit to
          anything bigger.
        </p>
        <OfferCtaPair
          primaryLabel="Start with a few questions"
          primaryHref={offer.applyHref}
          secondaryLabel="See how Discovery works"
          secondaryHref="#how-discovery-works"
          secondaryExternal={false}
          purposeLine="A few questions about where customers get stuck, no pitch deck. Marco replies within one business day, Tuesday to Saturday."
        />

        {heroDemo ? (
          <figure className="op-hero-figure">
            <div className="op-hero-frame">
              <img
                src={heroDemo.visual.src}
                alt={heroDemo.visual.alt}
                width={heroDemo.visual.width}
                height={heroDemo.visual.height}
                decoding="async"
                fetchPriority="high"
              />
              <span className="op-signal-sweep" aria-hidden="true" />
            </div>
            <figcaption className="op-caption">{heroCaption}</figcaption>
          </figure>
        ) : null}
      </header>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">Sound familiar?</h2>
        <ul className="op-plain-list">
          {leaks.map((leak) => (
            <li key={leak}>{leak}</li>
          ))}
        </ul>
        <p className="op-prose">
          If one of those sounds like your week, that is the leak. Discovery finds it, proves it,
          and shows the fix working. Serrano Signal is a generalist studio for local service
          businesses with booking friction, based in Orlando, Florida, and working remote across
          the United States. No single trade, no template with your logo swapped in.
        </p>
      </section>

      <section
        id="how-discovery-works"
        className="op-section"
        style={{ "--op-step": 2 } as CSSProperties}
      >
        <h2 className="op-h2">How Discovery works</h2>
        <ol className="op-step-list">
          {steps.map((step) => (
            <li key={step.num} className="op-step-row">
              <span className="op-step-num">{step.num}</span>
              <p className="op-prose">
                <strong className="op-step-lead">{step.lead}</strong> {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="op-section" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">Three ways in, kept separate</h2>
        <p className="op-prose">
          Free previews and paid work are different things here, on purpose. Each door below
          starts and stops on its own terms, so a free look never quietly becomes a bill.
        </p>
        <ol className="op-step-list">
          {threeDoors.map((door, index) => (
            <li key={door.name} className="op-step-row">
              <span className="op-step-num">{String(index + 1).padStart(2, "0")}</span>
              <p className="op-prose">
                <strong className="op-step-lead">{door.name}.</strong> {door.priceLabel}.{" "}
                {door.body}
              </p>
            </li>
          ))}
        </ol>
        <p className="op-prose">{offer.terms.deliveryGuaranteeLabel}</p>
      </section>

      <section className="op-section" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">See the kind of thing I mean</h2>
        <p className="op-prose">
          Concept demos, labeled concept, built before the pitch for Orlando-area businesses:
          one mobile detailing business, two house-cleaning companies, one Brazilian Jiu-Jitsu
          academy, and three salons. Each one shows a booking flow rebuilt
          around real services. No client results are claimed here. These are proof of how I work,
          not proof of what happened for a client, because founding clients are exactly who I am
          looking for right now.
        </p>
        <p className="op-inline-link-row">
          <Link href="/proof/" className="op-text-link">
            See the generalist proof page
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/scorecard/" className="op-text-link">
            See the honest scorecard, zero clients and all
          </Link>
        </p>
        <ul className="op-demo-list">
          {conceptDemos.map((demo) => (
            <li key={demo.href} className="op-demo-row">
              <div className="op-demo-meta">
                <span className="op-demo-name">{demo.name}</span>
                <span className="op-demo-area">{demo.area}</span>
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
      </section>

      <section className="op-section" style={{ "--op-step": 4 } as CSSProperties}>
        <h2 className="op-h2">What it costs</h2>
        <p className="op-prose">
          Founding Client Discovery is {founding.priceLabel} for the first {founding.spots}{" "}
          clients, regular {founding.regularPriceLabel}, {founding.timelineLabel}. Half to start,
          half on delivery, through Stripe Invoicing. If we keep going, Design is{" "}
          {design.priceLabel} and Launch is {launch.priceLabel}, and {founding.priceLabel} of your
          Discovery fee credits toward Design if you book it within 30 days. Full terms are on the
          promise page.
        </p>
        <p className="op-prose">{offer.terms.carePlanLabel}</p>
        <p className="op-prose">{offer.terms.textBackAddonLabel}</p>
        <p className="op-inline-link-row">
          <Link href="/promise/" className="op-text-link">
            Read the written promise
          </Link>
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 5 } as CSSProperties}>
        <h2 className="op-h2">Questions owners actually ask</h2>
        <OfferFaqList items={orlandoFaqs} />
      </section>

      <section className="op-section op-close" style={{ "--op-step": 6 } as CSSProperties}>
        <h2 className="op-h2">Tell me where customers hesitate.</h2>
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

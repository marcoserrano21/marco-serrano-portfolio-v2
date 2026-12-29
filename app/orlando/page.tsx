import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  OfferCtaPair,
  OfferFaqList,
  OfferPageShell,
  type OfferFaqItem,
} from "@/components/OfferPageShell";
import { founding, getSprint, offer, serviceDoors, servicesWording, threeDoors } from "@/content/offer";
import { getProject } from "@/content/projects";
import { ogImageFor, siteName, siteUrl, studioName } from "@/lib/site";

const discovery = getSprint("discovery");
const design = getSprint("design");
const launch = getSprint("launch");
const specDemosProject = getProject("spec-demos");
// Non-salon demos first (detailing, cleaning, martial arts, then salons)
// so varied proof leads and the hero image is a detailing concept.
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

const title = "Websites, Marketing & Numbers for Orlando Businesses | Marco Serrano";
const description = `Websites people finish using, plus marketing, numbers, and customer experience in Orlando, Florida. Discovery shows a clickable fix in ${discovery.timelineLabel}. Founding ${founding.priceLabel} for the first ${founding.spots} clients.`;
const url = `${siteUrl}/orlando/`;

const pageOg = ogImageFor("orlando", "Serrano Signal in Orlando, Florida: websites, marketing, and numbers");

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

const orlandoFaqs: ReadonlyArray<OfferFaqItem> = [
  {
    question: "Do I own my website?",
    answer:
      "Yes. Your site lives in accounts you own, your domain stays yours, and Marco hands over the files. If you leave, it stays yours.",
  },
  {
    question: "What if I just want the audit?",
    answer:
      "That is Discovery. You get a clickable fix and a plan in order, in 7 to 10 days. No obligation after.",
  },
  {
    question: "Do you promise more bookings?",
    answer:
      "No. Nobody honest can. I promise a clickable fix, a plan in order, and numbers we can both check.",
  },
  {
    question: "Where are you?",
    answer:
      "Orlando, Florida. Remote works too. Calls Sundays and Mondays, plus Tuesday to Saturday after 8 PM ET. Replies within one business day, Tuesday to Saturday.",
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
  "No prices or hours, so people call, DM, or leave.",
  "The main button is buried or broken on phones.",
  "Google, Instagram, and your site all say different things.",
];

const steps = [
  {
    num: "01",
    lead: "We talk.",
    body: "Thirty minutes. Your business, how customers find you, where they give up. No pitch.",
  },
  {
    num: "02",
    lead: "I check and build.",
    body: "One main path, plus Google listing, reviews, and what AI answers say about you. Then a clickable preview of the main fix.",
  },
  {
    num: "03",
    lead: "You decide.",
    body: `You get the preview, a recorded walkthrough, and a fix plan in ${discovery.timelineLabel}. Keep going, or stop there. The plan is yours.`,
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
            Websites people
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            actually finish using.
          </span>
        </h1>
        <p className="op-subhead">
          Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow. Discovery {founding.priceLabel}, first {founding.spots} clients.
        </p>
        <OfferCtaPair
          primaryLabel="Start with a few questions"
          primaryHref={offer.applyHref}
          secondaryLabel="See how Discovery works"
          secondaryHref="#how-discovery-works"
          secondaryExternal={false}
          purposeLine="A few questions about where customers get stuck. No pitch deck."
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
        <h2 className="op-h2">Pick the door you need</h2>
        <p className="op-prose">{servicesWording}</p>
        <ul className="op-plain-list">
          {serviceDoors.map((door) => (
            <li key={door.name}>
              <strong>{door.name}.</strong> {door.body}
            </li>
          ))}
        </ul>
        <p className="op-prose">
          Orlando, Florida, and remote across the United States. Booking is one example,
          never the promise.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">Sound familiar?</h2>
        <ul className="op-plain-list">
          {leaks.map((leak) => (
            <li key={leak}>{leak}</li>
          ))}
        </ul>
        <p className="op-prose">
          Sound like your week? Discovery finds that spot and shows the fix working. Based in
          Orlando, Florida, remote across the United States. No template with your logo swapped in.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">Orlando, plainly</h2>
        <p className="op-prose">
          Marco is based in Orlando, Florida, and works remote across the United States. Calls
          Sundays and Mondays, plus Tuesday to Saturday after 8 PM ET. Replies within one
          business day, Tuesday to Saturday.
        </p>
        <ul className="op-plain-list">
          <li><strong>Google listing.</strong> Hours, phone, and services match your site.</li>
          <li><strong>Reviews.</strong> What people praise, what they warn about, answered plainly.</li>
          <li><strong>Search and social.</strong> Same name, same prices, same next step everywhere.</li>
          <li><strong>AI answers.</strong> What AI tools say about you, checked against your real facts.</li>
          <li><strong>Your main path on a phone.</strong> Prices, contact, and the main button, finished in taps.</li>
        </ul>
        <p className="op-prose">
          That check is inside Discovery, with 3 fixes in order. No rankings or bookings promised.
        </p>
        <p className="op-inline-link-row">
          <Link href="/promise/" className="op-text-link">Read prices and the written promise</Link>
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
          Free and paid work stay separate here. A free look never quietly becomes a bill.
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
          Concept demos, labeled concept, built before the pitch: detailing, house cleaning,
          Brazilian Jiu-Jitsu, and salons. Each shows one stuck path rebuilt around real services. No
          client results claimed. This is proof of how I work.
        </p>
        <p className="op-inline-link-row">
          <Link href="/proof/" className="op-text-link">
            See the proof page
          </Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/scorecard/" className="op-text-link">
            See the honest scorecard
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
          Discovery is {founding.priceLabel} for the first {founding.spots} clients, then{" "}
          {founding.regularPriceLabel}, in {founding.timelineLabel}. Half to start, half on
          delivery. Design is {design.priceLabel}. Launch is {launch.priceLabel}. Your{" "}
          {founding.priceLabel} Discovery fee credits toward Design if booked within 30 days.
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
        <h2 className="op-h2">Tell me where customers give up.</h2>
        <p className="op-prose">
          Discovery is {founding.priceLabel} for the first {founding.spots} clients, then{" "}
          {founding.regularPriceLabel}, in {founding.timelineLabel}.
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

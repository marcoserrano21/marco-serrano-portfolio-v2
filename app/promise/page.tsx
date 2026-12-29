import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { FoundingRiskReversal, OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import Link from "next/link";
import { founding, getSprint, offer, partnerDoor, serviceDoors, servicesWording, threeDoors } from "@/content/offer";
import { ogImageFor, siteName, siteUrl, studioName } from "@/lib/site";

const discovery = getSprint("discovery");
const design = getSprint("design");
const launch = getSprint("launch");
const foundingHalf = `$${(founding.price / 2).toLocaleString("en-US")}`;
const carePlanPrice = offer.terms.carePlanLabel.match(/\$\d+\/month/)?.[0] ?? "";
const selfManagePrice = offer.terms.carePlanLabel.match(/\$0/)?.[0] ?? "";
// Marco's open decision: keep the canonical small-change rate in this one place only.
const smallChangeRate = "$75";

const title = "Pricing & Written Promise | Serrano Signal, Orlando";
const description = `Fixed prices, written terms. Discovery ${founding.priceLabel} for the first ${founding.spots} clients, then ${discovery.priceLabel}. Design ${design.priceLabel}. Launch ${launch.priceLabel}. You own your site and domain.`;
const url = `${siteUrl}/promise/`;

const pageOg = ogImageFor("promise", "Serrano Signal pricing and written promise");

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
        { "@type": "ListItem", position: 2, name: "Written promise", item: url },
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

const priceRows = [
  {
    name: discovery.name,
    price: founding.priceLabel,
    note: `First ${founding.spots} clients · then ${discovery.priceLabel} · ${discovery.timelineLabel}`,
    description:
      "Marco checks one main path, plus your marketing. You get a clickable fix and a plan in order.",
  },
  {
    name: design.name,
    price: design.priceLabel,
    note: design.timelineLabel,
    description: `Page sketches, a clickable preview, and clear build notes for one main path. Your ${founding.priceLabel} Discovery credit applies here if booked within 30 days.`,
  },
  {
    name: launch.name,
    price: launch.priceLabel,
    note: launch.timelineLabel,
    description:
      "Your live site in accounts you own, domain connected, files handed over. One landing page up to 8 sections, or an agreed small site. Missed-call text-back is an add-on, priced in Discovery.",
  },
  {
    name: "After launch",
    price: `${selfManagePrice} / ${carePlanPrice}`,
    note: "Optional",
    description: `${offer.terms.carePlanLabel} Small changes outside a plan are ${smallChangeRate} each.`,
  },
];

const promises = [
  offer.terms.deliveryGuaranteeLabel,
  "A clickable preview in Discovery, not slides about one.",
  "Dates in writing after we start. If something slips, you hear it before the deadline.",
  "One round of changes per step, and 14-day bug-fix support.",
  "A recorded walkthrough you can replay without me.",
  "You own your site accounts, domain, and files at Launch. Forms go to your inbox.",
  "Replies within one business day, Tuesday to Saturday. Marco runs the calls.",
];

const nonPromises = [
  "No rankings, traffic, bookings, or revenue numbers. Anyone promising those is guessing with your money.",
  "No money-back guarantee. The timing promise above is the only one of its kind. Risk stays low: small fixed start, half on delivery, preview first.",
  "Online stores, member accounts, custom booking, and complex moves are priced separately, never stuffed into Launch.",
];

export default function PromisePage() {
  return (
    <OfferPageShell
      active="promise"
      smallPrint={`Prices are USD. Founding spots: ${founding.spots}, claimed only on signed agreement or first payment. Concept demos elsewhere on this site are labeled concept and claim no client results.`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="op-hero">
        <p className="op-eyebrow">Serrano Signal · Written Terms</p>
        <h1 className="op-h1">
          <span className="op-reveal-line" style={{ "--op-delay": "0ms" } as CSSProperties}>
            Every price, in writing,
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            before you pay.
          </span>
        </h1>
        <p className="op-subhead">
          No call needed to learn the price. Discovery is {founding.priceLabel} for the first{" "}
          {founding.spots} clients, then {discovery.priceLabel}.
        </p>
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
      </section>

      <section className="op-section" style={{ "--op-step": 1 } as CSSProperties}>
        <h2 className="op-h2">The prices</h2>
        <dl className="op-ledger">
          {priceRows.map((row) => (
            <div key={row.name} className="op-ledger-row">
              <div className="op-ledger-head">
                <dt className="op-ledger-name">{row.name}</dt>
                <div className="op-ledger-price-block">
                  <span className="op-ledger-price">{row.price}</span>
                  <span className="op-ledger-note">{row.note}</span>
                </div>
              </div>
              <dd className="op-ledger-desc">{row.description}</dd>
            </div>
          ))}
        </dl>
        <p className="op-prose">
          Payment: {offer.terms.paymentLabel}, through Stripe Invoicing. Founding Client Discovery is{" "}
          {foundingHalf} and {foundingHalf}. A spot is claimed on signed agreement or first
          payment, confirmed in writing before you pay.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">Three ways in, kept separate</h2>
        <p className="op-prose">
          Separate steps, separate prices. Nothing to buy monthly before Launch.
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
        <p className="op-inline-link-row">
          <a href="/scorecard/" className="op-text-link">
            See the honest scorecard
          </a>
        </p>
        <p className="op-inline-link-row">
          <a href="/proof/" className="op-text-link">
            See the proof page
          </a>
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">What I promise</h2>
        <ul className="op-plain-list">
          {promises.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="op-section" style={{ "--op-step": 3 } as CSSProperties}>
        <h2 className="op-h2">What I do not promise</h2>
        <ul className="op-plain-list">
          {nonPromises.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="op-section" style={{ "--op-step": 4 } as CSSProperties}>
        <h2 className="op-h2">If you walk away</h2>
        <p className="op-prose">
          You keep the Discovery plan and preview. At Launch, you keep the site, domain, and
          files. No exit fee. Ending a step early means you pay for work done, stated before we
          start.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 5 } as CSSProperties}>
        <h2 className="op-h2">Who this is not for</h2>
        <p className="op-prose">
          Need ads managed, daily posting, or cold calls? I am not that, and I will say so fast.
          Discovery is for owners who want one clear fix, shown working, before bigger spend.
        </p>
      </section>

      <section id="partner" className="op-section" style={{ "--op-step": 5 } as CSSProperties}>
        <h2 className="op-h2">{partnerDoor.name}</h2>
        <p className="op-prose">{partnerDoor.body}</p>
        <p className="op-prose">
          Good fit: a demo your client can click, one stuck path rebuilt, or a Discovery-style
          check under your name. Not a fit: daily posting, ads management, or cold calls.
        </p>
        <p className="op-inline-link-row">
          <Link href="/apply/" className="op-text-link">Start a partner brief</Link>
        </p>
        <p className="op-inline-link-row">
          <Link href="/proof/" className="op-text-link">See the proof page first</Link>
        </p>
      </section>

      <section className="op-section op-close" style={{ "--op-step": 6 } as CSSProperties}>
        <h2 className="op-h2">
          Start with Discovery: {founding.priceLabel}, first {founding.spots} clients.
        </h2>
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

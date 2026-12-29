import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { OfferCtaPair, OfferPageShell } from "@/components/OfferPageShell";
import { founding, getSprint, offer, threeDoors } from "@/content/offer";
import { ogImage, siteName, siteUrl, studioName } from "@/lib/site";

const discovery = getSprint("discovery");
const design = getSprint("design");
const launch = getSprint("launch");
const foundingHalf = `$${(founding.price / 2).toLocaleString("en-US")}`;
const carePlanPrice = offer.terms.carePlanLabel.match(/\$\d+\/month/)?.[0] ?? "";
const selfManagePrice = offer.terms.carePlanLabel.match(/\$0/)?.[0] ?? "";
// Marco's open decision: keep the canonical small-change rate in this one place only.
const smallChangeRate = "$75";

const title = "Pricing & Written Promise | Serrano Signal, Orlando";
const description = `Fixed prices, written terms. Discovery ${discovery.priceLabel}, founding ${founding.priceLabel} for the first ${founding.spots} clients. Design ${design.priceLabel}. Launch ${launch.priceLabel}. You own hosting, domain, and source. No lock-in, no revenue promises.`;
const url = `${siteUrl}/promise/`;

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
    price: discovery.priceLabel,
    note: `Founding ${founding.priceLabel}, first ${founding.spots} clients · ${discovery.timelineLabel}`,
    description:
      "Audit of one flow, marketing check, clickable preview of the key fix, prioritized fix plan.",
  },
  {
    name: design.name,
    price: design.priceLabel,
    note: design.timelineLabel,
    description: `Wireframes to a clickable prototype plus build-ready specs for one core flow. Your ${founding.priceLabel} Discovery credit applies here if booked within 30 days after Discovery.`,
  },
  {
    name: launch.name,
    price: launch.priceLabel,
    note: launch.timelineLabel,
    description:
      "Production build and deployment to hosting you own, domain connected, QA, source handoff. One landing page up to 8 sections, or an agreed small marketing site. Missed-call text-back setup is a Launch add-on, quoted in Discovery, on tools you own.",
  },
  {
    name: "After launch",
    price: `${selfManagePrice} / ${carePlanPrice}`,
    note: "Optional",
    description: `${offer.terms.careEngineLabel} Care Plan cancels with 7 days notice. Small changes outside a plan are ${smallChangeRate} each.`,
  },
];

const promises = [
  "Delivery guarantee: your Discovery preview in 7 days or the second half is waived. Discovery is a preview-plus-plan, and that timing promise is the guarantee.",
  "A clickable working preview in Discovery, not a slide deck about one.",
  "Dates confirmed in writing after kickoff. If something slips, you hear it from me before the deadline, not after.",
  "One consolidated revision round per sprint, and 14-day bug-fix support on delivered work.",
  "A recorded walkthrough of every decision, so you can replay it without me.",
  "You own the hosting account, the domain, and the source files at Launch. Forms go to your inbox. Analytics live in your account.",
  "Replies within one business day, Tuesday to Saturday. Marco runs the calls himself.",
];

const nonPromises = [
  "No rankings, traffic, bookings, or revenue numbers. Anyone guaranteeing those before seeing your business is guessing with your money.",
  "No money-back guarantee, and no outcome is guaranteed either. The one guarantee is delivery timing on the Discovery preview. The rest of the risk control is the structure: small fixed start, half on delivery, preview before the bigger commitment, credit toward Design.",
  "Ecommerce, member accounts, custom booking engines, custom backends, and complex migrations are quoted separately, never quietly stuffed into Launch.",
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
            Every Serrano Signal price, in writing,
          </span>{" "}
          <span className="op-reveal-line" style={{ "--op-delay": "90ms" } as CSSProperties}>
            before you pay a dollar.
          </span>
        </h1>
        <p className="op-subhead">
          Most agencies make you book a call to learn the price. Here is the price, what it
          includes, what it does not, and what happens if you walk away.
        </p>
      </header>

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
          Payment: {offer.terms.paymentLabel}, Stripe Invoicing. Founding Client Discovery is{" "}
          {foundingHalf} and {foundingHalf}. A founding spot is claimed on signed agreement or
          first payment, first-come, confirmed in writing before you pay.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 2 } as CSSProperties}>
        <h2 className="op-h2">Three ways in, kept separate</h2>
        <p className="op-prose">
          {offer.terms.leakSnapshotLabel} {offer.terms.previewPlusPlanLabel} There is no
          separate monthly product to buy before Launch: the Care Plan starts only after a site
          is live.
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
        <p className="op-prose">{offer.terms.textBackAddonLabel}</p>
        <p className="op-inline-link-row">
          <a href="/scorecard/" className="op-text-link">
            See the honest scorecard
          </a>
        </p>
        <p className="op-inline-link-row">
          <a href="/proof/" className="op-text-link">
            See the concept proof across categories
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
          You keep the Discovery plan and preview. At Launch you keep the site, domain, and source.
          Care Plan cancels with 7 days notice, or self-manage for {selfManagePrice}. There is no
          hostage clause and no exit fee. Ending a sprint early means you pay for work done,
          stated in the proposal before we start.
        </p>
      </section>

      <section className="op-section" style={{ "--op-step": 5 } as CSSProperties}>
        <h2 className="op-h2">Who this is not for</h2>
        <p className="op-prose">
          If you need ads managed, daily social posting, cold calls, or a full-time marketing
          department, I am not that, and I will say so on the first call. Discovery is for owners
          who suspect the website or booking flow is costing them customers and want to see the fix
          before paying for the rebuild.
        </p>
      </section>

      <section className="op-section op-close" style={{ "--op-step": 6 } as CSSProperties}>
        <h2 className="op-h2">Still reading? Good. That means the terms work for you.</h2>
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

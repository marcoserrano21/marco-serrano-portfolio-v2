// Single source of truth for the Serrano Signal offer (proposal v5.2).
// Every price, timeline, contact detail, and term shown on the site should
// import from here so the tile, Notes, Gon, and contact copy cannot drift.

export type SprintId = "discovery" | "design" | "launch";

export type Sprint = {
  id: SprintId;
  name: string;
  price: number;
  priceLabel: string;
  timelineLabel: string;
  includes: string;
  summary: string;
  recommended?: boolean;
  foundingPrice?: number;
  foundingPriceLabel?: string;
};

const money = (amount: number) => `$${amount.toLocaleString("en-US")}`;

export const offer = {
  brand: "Serrano Signal",
  owner: "Marco Serrano",
  disciplines: "UI/UX, product, and digital marketing",
  audience: "startups, creators, and small business owners",
  locationLabel: "Orlando + remote",
  email: "hello@serranosignal.com",
  emailHref: "mailto:hello@serranosignal.com",
  calendlyLabel: "calendly.com/mhmjay15/30min",
  calendlyUrl: "https://calendly.com/mhmjay15/30min",
  oneLiner:
    "Serrano Signal is Marco Serrano's studio for UI/UX, product, and digital marketing, built for startups, creators, and small business owners in Orlando and remote.",
  availability: {
    callsLabel: "Calls Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment",
    asyncLabel: "Async Tuesdays to Saturdays, reply within 1 business day",
    summary:
      "Live calls run Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Async messages get a reply within 1 business day, Tuesdays to Saturdays.",
  },
  terms: {
    paymentLabel: "50% upfront, 50% on delivery",
    paymentSummary:
      "Every sprint is 50% upfront and 50% on delivery via Stripe Invoicing: Founding Client Discovery $200/$200, Discovery $300/$300, Design $750/$750, Launch $450/$450.",
    revisionLabel: "One consolidated revision round per sprint",
    bugFixLabel: "14-day bug-fix support",
    upgradeCreditLabel: "$400 upgrade credit toward Design only if booked within 30 days after Discovery",
    summary:
      "Each sprint includes one consolidated revision round and 14-day bug-fix support. Discovery carries a $400 upgrade credit toward Design only if booked within 30 days after Discovery.",
  },
} as const;

export const sprints: Sprint[] = [
  {
    id: "discovery",
    name: "Discovery",
    price: 600,
    priceLabel: money(600),
    foundingPrice: 400,
    foundingPriceLabel: money(400),
    timelineLabel: "7 to 10 days",
    includes:
      "audit of one flow, a marketing audit (local SEO check, funnel leak map, data snapshot where visible, and 3 ranked growth moves), a clickable working preview of the key fix, and a prioritized fix plan",
    summary:
      "Audit of one flow plus a marketing audit: local SEO check, funnel leak map, data snapshot where visible, and 3 ranked growth moves. Includes a clickable working preview of the key fix and a prioritized fix plan. No rankings or traffic promised. Recommended starting point before committing to a larger sprint.",
    recommended: true,
  },
  {
    id: "design",
    name: "Design",
    price: 1500,
    priceLabel: money(1500),
    timelineLabel: "14 to 21 days",
    includes: "wireframes to a clickable prototype plus build-ready specs",
    summary:
      "Wireframes to a clickable prototype plus build-ready specs for one core flow. Discovery carries a $400 upgrade credit toward Design only if booked within 30 days after Discovery.",
  },
  {
    id: "launch",
    name: "Launch",
    price: 900,
    priceLabel: money(900),
    timelineLabel: "14 days",
    includes: "build and launch support, QA, and clean handoff",
    summary:
      "Build and launch support, QA, and clean handoff for an approved design, priced and timed on its own so the last step never becomes a surprise.",
  },
];

export const getSprint = (id: SprintId): Sprint => sprints.find((sprint) => sprint.id === id)!;

export const founding = {
  sprintId: "discovery" as SprintId,
  spots: 3,
  price: 400,
  priceLabel: money(400),
  regularPrice: 600,
  regularPriceLabel: money(600),
  timelineLabel: "7 to 10 days",
  label: "Founding Client Discovery: $400 (regular $600, first 3 clients)",
  summary:
    "Founding Client Discovery: $400 (regular $600, first 3 clients). Same sprint, same 7 to 10 day timeline while those first 3 client spots are open.",
} as const;

// Tile data for the stage. This replaces the old rotating field-notes tile:
// one clear offer, readable in five seconds, no rotation.
export const foundingOffer = {
  id: "founding-offer",
  kicker: "Serrano Signal · Founding Client Discovery",
  title: "Founding Client Discovery: $400 (regular $600, first 3 clients)",
  body: "UI/UX, product, and digital marketing for startups, creators, and small business owners. Discovery is the recommended starting point, in Orlando or remote.",
  ctaLine: "Want one built for your business? Start with Founding Client Discovery, $400.",
  priceLabel: founding.priceLabel,
  regularPriceLabel: founding.regularPriceLabel,
  timelineLabel: founding.timelineLabel,
  termsLabel: `${offer.terms.paymentLabel} · ${offer.terms.revisionLabel.toLowerCase()}`,
  primaryCta: { label: "Send a brief", href: offer.emailHref },
  secondaryCta: { label: "Book a call", href: offer.calendlyUrl },
} as const;

export const pricingLine =
  "Founding Client Discovery: $400 (regular $600, first 3 clients, 7 to 10 days), Design $1,500 (14 to 21 days), Launch $900 (14 days).";

export const sprintInclusionsLine =
  `What you get: Discovery (${getSprint("discovery").includes}); Design (${getSprint("design").includes}); Launch (${getSprint("launch").includes}).`;

export const offerTermsLine = `${offer.terms.paymentSummary} ${offer.terms.summary}`;

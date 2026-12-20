// Single source of truth for the Serrano Signal offer (proposal v5.1).
// Every price, timeline, contact detail, and term shown on the site should
// import from here so the tile, Notes, Gon, and contact copy cannot drift.

export type SprintId = "discovery" | "design" | "launch";

export type Sprint = {
  id: SprintId;
  name: string;
  price: number;
  priceLabel: string;
  timelineLabel: string;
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
    paymentSummary: "Every sprint is 50% upfront and 50% on delivery.",
    revisionLabel: "One consolidated revision round per sprint",
    bugFixLabel: "14-day bug-fix support",
    upgradeCreditLabel: "$500 upgrade credit toward Design only",
    summary:
      "Each sprint includes one consolidated revision round and 14-day bug-fix support. Discovery carries a $500 upgrade credit toward Design only.",
  },
} as const;

export const sprints: Sprint[] = [
  {
    id: "discovery",
    name: "Discovery",
    price: 750,
    priceLabel: money(750),
    foundingPrice: 500,
    foundingPriceLabel: money(500),
    timelineLabel: "7 to 10 days",
    summary: "The recommended starting point. Start here before committing to a larger sprint.",
    recommended: true,
  },
  {
    id: "design",
    name: "Design",
    price: 2500,
    priceLabel: money(2500),
    timelineLabel: "14 to 21 days",
    summary: "The design sprint. Discovery's $500 upgrade credit applies toward Design only.",
  },
  {
    id: "launch",
    name: "Launch",
    price: 1500,
    priceLabel: money(1500),
    timelineLabel: "14 days",
    summary: "The launch sprint, priced and timed on its own so the last step never becomes a surprise.",
  },
];

export const getSprint = (id: SprintId): Sprint => sprints.find((sprint) => sprint.id === id)!;

export const founding = {
  sprintId: "discovery" as SprintId,
  spots: 3,
  price: 500,
  priceLabel: money(500),
  regularPrice: 750,
  regularPriceLabel: money(750),
  timelineLabel: "7 to 10 days",
  label: "Founding Client Discovery: $500 (regular $750, first 3 clients)",
  summary:
    "Founding Client Discovery: $500 (regular $750, first 3 clients). Same sprint, same 7 to 10 day timeline while those first 3 client spots are open.",
} as const;

// Tile data for the stage. This replaces the old rotating field-notes tile:
// one clear offer, readable in five seconds, no rotation.
export const foundingOffer = {
  id: "founding-offer",
  kicker: "Serrano Signal · Founding Client Discovery",
  title: "Founding Client Discovery: $500 (regular $750, first 3 clients)",
  body: "UI/UX, product, and digital marketing for startups, creators, and small business owners. Discovery is the recommended starting point, in Orlando or remote.",
  ctaLine: "Want one built for your business? Start with Founding Client Discovery, $500.",
  priceLabel: founding.priceLabel,
  regularPriceLabel: founding.regularPriceLabel,
  timelineLabel: founding.timelineLabel,
  termsLabel: `${offer.terms.paymentLabel} · ${offer.terms.revisionLabel.toLowerCase()}`,
  primaryCta: { label: "Send a brief", href: offer.emailHref },
  secondaryCta: { label: "Book a call", href: offer.calendlyUrl },
} as const;

export const pricingLine =
  "Founding Client Discovery: $500 (regular $750, first 3 clients, 7 to 10 days), Design $2,500 (14 to 21 days), Launch $1,500 (14 days).";

export const offerTermsLine = `${offer.terms.paymentSummary} ${offer.terms.summary}`;

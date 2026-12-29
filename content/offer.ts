// Single source of truth for the Serrano Signal offer (proposal v5.4).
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
  audience: "local service businesses with booking friction, plus startups and creators",
  locationLabel: "Orlando + remote",
  email: "hello@serranosignal.com",
  emailHref: "mailto:hello@serranosignal.com",
  applyHref: "/apply/",
  calendlyLabel: "calendly.com/mhmjay15/30min",
  calendlyUrl: "https://calendly.com/mhmjay15/30min",
  oneLiner:
    "Serrano Signal is Marco Serrano's studio for UI/UX, product, and digital marketing, built for local service businesses with booking friction in Orlando, Florida, and remote across the United States.",
  availability: {
    callsLabel: "Marco runs the calls: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment",
    asyncLabel: "Async Tuesdays to Saturdays, reply within 1 business day",
    summary:
      "Marco runs the kickoff, walkthrough, and close calls himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Async messages get a reply within 1 business day, Tuesdays to Saturdays.",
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
    walkthroughLabel: "a recorded screen walkthrough, checked for smooth playback",
    handoffLabel:
      "At Launch the site is deployed to hosting you own, your domain is connected, and the source files are handed over with a handoff doc on final payment, so the site and domain stay yours if you ever leave.",
    carePlanLabel:
      "After launch, the optional Care Plan is $99/month via Stripe Subscription: a monthly Google Business Profile post, review replies drafted for your approval, one small fix a month (no rollover), a monthly numbers snapshot, plus hosting oversight, SSL and uptime checks, and bug fixes. Cancel with 7 days notice. Or self-manage for $0 after handoff.",
    careEngineLabel:
      "The Care Plan runs like a small monthly engine: a monthly Google Business Profile post, review replies drafted for your approval, one small fix a month (no rollover), a monthly numbers snapshot, plus hosting oversight, SSL and uptime checks, and bug fixes.",
    previewPlusPlanLabel:
      "Discovery is a preview-plus-plan: a clickable working preview of the key fix plus a prioritized fix plan, not a report alone.",
    deliveryGuaranteeLabel:
      "Delivery guarantee: the clickable Discovery preview is delivered within 7 days of kickoff or the second half of the Discovery fee is waived. The full Discovery sprint, audit plus preview plus prioritized plan, runs 7 to 10 days; the guarantee covers the preview milestone and delivery timing only, never rankings, traffic, bookings, or revenue, and it does not change the Design timeline.",
    leakSnapshotLabel:
      "The free 48-hour leak snapshot is outreach-only: when Marco reaches out, it is one screenshot and one named leak, not a full build and not something you can order.",
    textBackAddonLabel:
      "Missed-call text-back setup is a Launch add-on, quoted in Discovery, set up on tools you own. No reselling and no AI receptionist.",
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
      "Audit of one flow plus a marketing audit: local SEO check, funnel leak map, data snapshot where visible, and 3 ranked growth moves. Includes a clickable working preview of the key fix and a prioritized fix plan: a preview-plus-plan, not a report alone. Delivery guarantee: the clickable preview is delivered within 7 days of kickoff or the second half of the Discovery fee is waived; the full Discovery sprint runs 7 to 10 days. No rankings or traffic promised. Recommended starting point before committing to a larger sprint.",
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
    includes:
      "production build and deployment to client-owned hosting, domain connection, QA, and source handoff for one landing page (up to 8 sections) or an agreed small marketing site",
    summary:
      "Production build and live deployment to hosting you own, domain connection, QA, and source handoff with a handoff doc on final payment. Launch covers one landing page (up to 8 sections) or an agreed small marketing site; ecommerce, member areas, custom booking, backend work, and complex migrations are quoted separately. Missed-call text-back setup is a Launch add-on quoted in Discovery, on tools you own.",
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
  body: "UI/UX, product, and digital marketing for local service businesses with booking friction. Discovery is the recommended starting point, in Orlando, Florida, or remote across the United States.",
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

export const offerTermsLine = `${offer.terms.paymentSummary} ${offer.terms.summary} ${offer.terms.handoffLabel} ${offer.terms.carePlanLabel}`;

export const processLine = `Marco runs the kickoff, walkthrough, and close calls himself. Walkthroughs also come as ${offer.terms.walkthroughLabel}, so you can replay every decision.`;

// Three doors, Marco Dec 28, 2026. The free snapshot is an outreach
// gesture, Discovery is the paid preview-plus-plan, and there is no
// separate $99 product: $99 is the monthly Care Plan after Launch only.
export const threeDoors = [
  {
    name: "Free 48-hour leak snapshot",
    priceLabel: "Free, outreach-only",
    body: "When Marco reaches out to a business, the snapshot is one screenshot and one named leak within 48 hours. It is not a full build and it is not something you can order.",
  },
  {
    name: "Discovery preview-plus-plan",
    priceLabel: founding.label,
    body: "The paid starting point: an audit of one flow, a marketing check, a clickable preview of the key fix, and a prioritized fix plan.",
  },
  {
    name: "Design, then Launch",
    priceLabel: `Design ${getSprint("design").priceLabel} · Launch ${getSprint("launch").priceLabel}`,
    body: "Only if the preview earns it. After Launch, the optional Care Plan keeps the monthly engine running, or you self-manage.",
  },
] as const;

// Honest scorecard, dated. Update weekly; never round up, never invent.
export const scorecard = {
  asOfLabel: "December 28, 2026",
  updatedLabel: "Updated weekly",
  rows: [
    { label: "Businesses contacted", value: "7", note: "Outreach sent as of December 28, 2026." },
    { label: "Replies", value: "1", note: "One reply so far. No call booked from it yet." },
    { label: "Calls booked", value: "0", note: "Plain zero. The next number that has to move." },
    { label: "Clients", value: "0", note: "Zero clients. That is the headline, not the footnote." },
    { label: "Collected", value: "$0", note: "No revenue claimed, because none exists yet." },
    { label: "Founding spots open", value: "3", note: "Claimed only on signed agreement or first payment." },
    { label: "Concept demos built", value: "7", note: "Labeled concept, built before the pitch, not client work." },
  ],
} as const;

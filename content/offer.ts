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
  intro: "Yo, I'm Marco, Filipino kid in Orlando. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online. Penny supervises.",
  bio: "Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow.",
  audience: "freelancers, makers, small shops and brands, startups, and creators",
  locationLabel: "Orlando + remote",
  email: "hello@serranosignal.com",
  emailHref: "mailto:hello@serranosignal.com",
  applyHref: "/apply/",
  calendlyLabel: "calendly.com/mhmjay15/30min",
  calendlyUrl: "https://calendly.com/mhmjay15/30min",
  oneLiner:
    "Yo, I'm Marco, Filipino kid in Orlando. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online. Penny supervises. Marco runs Serrano Signal for freelancers, makers, small shops and brands, startups, and creators, in Orlando, Florida, and remote across the United States.",
  availability: {
    callsLabel: "Marco runs the calls: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment",
    asyncLabel: "Messages Tuesday to Saturday, reply within 1 business day",
    summary:
      "Marco runs the first call, walkthrough, and closing call himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Messages get a reply within 1 business day, Tuesday to Saturday.",
  },
  terms: {
    paymentLabel: "50% upfront, 50% on delivery",
    paymentSummary:
      "50% upfront, 50% on delivery, through Stripe Invoicing. Founding Client Discovery $200/$200. Discovery $300/$300. Design $750/$750. Launch $450/$450.",
    revisionLabel: "One round of changes per step",
    bugFixLabel: "14-day bug-fix support",
    upgradeCreditLabel: "$400 credit toward Design only if booked within 30 days after Discovery",
    summary:
      "Each step includes one round of changes and 14-day bug-fix support. Discovery gives a $400 credit toward Design only if booked within 30 days after Discovery.",
    walkthroughLabel: "a recorded walkthrough you can replay",
    handoffLabel:
      "At Launch, your site lives in accounts you own. Your domain stays yours, and Marco hands over the files and a short guide on final payment.",
    carePlanLabel:
      "After launch, the optional Care Plan is $99/month through Stripe: one Google post a month, review replies drafted for your approval, one small fix a month (no rollover), a monthly numbers snapshot, checks that your site stays up and secure, and bug fixes. Cancel with 7 days notice. Or run it yourself for $0.",
    careEngineLabel:
      "Care Plan: one Google post a month, review replies drafted for your approval, one small fix a month (no rollover), a monthly numbers snapshot, checks that your site stays up and secure, and bug fixes.",
    previewPlusPlanLabel:
      "Discovery shows a clickable fix and a fix plan in order. Not just a report.",
    deliveryGuaranteeLabel:
      "Timing promise: your clickable Discovery preview arrives within 7 days after we start, or you do not pay the second half. Full Discovery takes 7 to 10 days. This covers timing only, never rankings, traffic, bookings, or revenue.",
    leakSnapshotLabel:
      "The free 48-hour snapshot is outreach-only: when Marco reaches out, it is one screenshot and one problem named. Not a full build, and not something you can order.",
    textBackAddonLabel:
      "Missed-call text-back is a Launch add-on, priced in Discovery, set up on tools you own. No reselling. No AI receptionist.",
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
      "a check of one main path (website, marketing, numbers, or customer experience), a marketing check (Google listing, reviews, what AI answers say about you, and 3 fixes in order), a clickable preview of the main fix, and a fix plan in order",
    summary:
      "Marco checks one main path, plus your marketing: Google listing, reviews, where customers drop off, what AI answers say about you, and 3 fixes in order. You get a clickable preview and a fix plan, not just a report. Preview within 7 days after we start or the second half is waived. Full Discovery takes 7 to 10 days. No rankings, traffic, bookings, or AI placement promised. Start here before a bigger step.",
    recommended: true,
  },
  {
    id: "design",
    name: "Design",
    price: 1500,
    priceLabel: money(1500),
    timelineLabel: "14 to 21 days",
    includes: "page sketches, a clickable preview, and clear build notes",
    summary:
      "Page sketches, a clickable preview, and clear build notes for one main path. Discovery gives a $400 credit toward Design only if booked within 30 days after Discovery.",
  },
  {
    id: "launch",
    name: "Launch",
    price: 900,
    priceLabel: money(900),
    timelineLabel: "14 days",
    includes:
      "your live site in accounts you own, domain connected, checked on phones and computers, and files handed over for one landing page (up to 8 sections) or an agreed small marketing site",
    summary:
      "Your live site in accounts you own, domain connected, checked on phones and computers, files and a short guide handed over on final payment. Launch covers one landing page (up to 8 sections) or an agreed small marketing site. Online stores, member areas, custom booking, behind-the-scenes systems, and complex moves are priced separately. Missed-call text-back is a Launch add-on priced in Discovery, on tools you own.",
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
    "Founding Client Discovery: $400 (regular $600, first 3 clients). Same work, same 7 to 10 days, while those first 3 spots are open.",
} as const;

// Tile data for the stage. This replaces the old rotating field-notes tile:
// one clear offer, readable in five seconds, no rotation.
export const foundingOffer = {
  id: "founding-offer",
  kicker: "Serrano Signal · Founding Client Discovery",
  title: "Founding Client Discovery: $400 (regular $600, first 3 clients)",
  body: "Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow. Marco builds websites people actually finish using. Start with Discovery, in Orlando, Florida, or remote across the United States.",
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

export const processLine = `Marco runs the first call, walkthrough, and closing call himself. You also get ${offer.terms.walkthroughLabel}.`;

// Three doors, Marco Dec 28, 2026. The free snapshot is an outreach
// gesture, Discovery is the paid see-the-fix-first step, and there is no
// separate $99 product: $99 is the monthly Care Plan after Launch only.
export const threeDoors = [
  {
    name: "Free 48-hour snapshot",
    priceLabel: "Free, outreach-only",
    body: "When Marco reaches out, you get one screenshot and one problem named within 48 hours. Not a full build. Not for order.",
  },
  {
    name: "Discovery: see the fix first",
    priceLabel: founding.label,
    body: "Marco checks one main path, plus your marketing. You get a clickable fix and a plan in order.",
  },
  {
    name: "Design, then Launch",
    priceLabel: `Design ${getSprint("design").priceLabel} · Launch ${getSprint("launch").priceLabel}`,
    body: "Only if the preview earns it. After Launch, add the Care Plan or run it yourself.",
  },
] as const;


// Service doors, Marco approved Dec 29, 2026. Booking is one
// example path, never the identity. No bookings, revenue, or ranking
// promises on any door.
export const servicesWording =
  "Yo, I'm Marco, Filipino kid in Orlando. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online. Penny supervises. Also startups, creators, brands, and orgs. Marco builds websites people actually finish using. Pick the door you need. Start small, see a working preview, then decide.";

export const serviceDoors = [
  { name: "Website build or redesign", body: "A site people can read, trust, and finish using on a phone." },
  { name: "UI/UX and product", body: "Screens and steps that match how people already think." },
  { name: "Digital marketing", body: "Google listing, reviews, search, social, and what AI answers say about you. Same facts everywhere, 3 fixes in order, numbers checked after. No ranking promises." },
  { name: "Analytics and numbers", body: "What people actually do, counted clean, no guessing." },
  { name: "Customer experience", body: "Where people hesitate, give up, or call instead. Fixed first." },
  { name: "AI-assisted workflows", body: "AI tools that save time, set up on accounts you own." },
] as const;

// Partner / overflow door (P1, Dec 29, 2026). White-label help for
// agencies and designers. No price promised on the site: scope, price,
// and dates are quoted and agreed in writing before work starts.
export const partnerDoor = {
  name: "Overflow help for agencies and designers",
  body: "White-label help when your plate is full: a clickable demo or one stuck path, under your name if we agree that first. Your client stays your client. No poaching, in writing. Scope, price, and dates agreed in writing before work starts, quoted per job.",
} as const;

// Honest scorecard, dated. Update weekly; never round up, never invent.
export const scorecard = {
  asOfLabel: "December 28, 2026",
  updatedLabel: "Updated weekly",
  rows: [
    { label: "Businesses contacted", value: "7", note: "Outreach sent as of December 28, 2026." },
    { label: "Replies", value: "1", note: "One reply so far." },
    { label: "Calls booked", value: "0", note: "The next number to move." },
    { label: "Clients", value: "0", note: "That is the headline, not the footnote." },
    { label: "Collected", value: "$0", note: "No revenue yet." },
    { label: "Founding spots open", value: "3", note: "Claimed only on signed agreement or first payment." },
    { label: "Concept demos built", value: "7", note: "Labeled concept, built before the pitch, not client work." },
  ],
} as const;

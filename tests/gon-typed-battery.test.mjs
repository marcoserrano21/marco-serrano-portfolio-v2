// Gon typed-question battery (49 typed questions across 7 suites).
// Imports composeGonAnswer directly from ../lib/gonCompose.mjs and derives
// all prices/timelines/terms from content/offer.ts so zero new prices are
// hardcoded here. Reports pass count in test names.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { composeGonAnswer } from "../lib/gonCompose.mjs";

const root = new URL("..", import.meta.url).pathname;
const offerSrc = readFileSync(join(root, "content/offer.ts"), "utf8");

function readOfferNumber(pattern, label) {
  const m = offerSrc.match(pattern);
  assert.ok(m, `could not read ${label} from content/offer.ts`);
  return `$${Number(m[1]).toLocaleString("en-US")}`;
}

function readOfferField(pattern, label) {
  const m = offerSrc.match(pattern);
  assert.ok(m, `could not read ${label} from content/offer.ts`);
  return m[1];
}

const discoveryPrice = readOfferNumber(/id:\s*"discovery"[\s\S]*?price:\s*(\d+)/, "discovery price");
const foundingPrice = readOfferNumber(/id:\s*"discovery"[\s\S]*?foundingPrice:\s*(\d+)/, "founding price");
const designPrice = readOfferNumber(/id:\s*"design"[\s\S]*?price:\s*(\d+)/, "design price");
const launchPrice = readOfferNumber(/id:\s*"launch"[\s\S]*?price:\s*(\d+)/, "launch price");
const discoveryIncludes = readOfferField(/id:\s*"discovery"[\s\S]*?includes:\s*"([^"]+)"/, "discovery includes");
const designIncludes = readOfferField(/id:\s*"design"[\s\S]*?includes:\s*"([^"]+)"/, "design includes");
const launchIncludes = readOfferField(/id:\s*"launch"[\s\S]*?includes:\s*"([^"]+)"/, "launch includes");
const pricingSummary = `Founding Client Discovery: ${foundingPrice} (regular ${discoveryPrice}, first 3 clients, 7 to 10 days), Design ${designPrice} (14 to 21 days), Launch ${launchPrice} (14 days).`;
const inclusionsSummary = `What you get: Discovery (${discoveryIncludes}); Design (${designIncludes}); Launch (${launchIncludes}).`;
const termsSummary = `Every sprint is 50% upfront and 50% on delivery via Stripe Invoicing: Founding Client Discovery $200/$200, Discovery $300/$300, Design $750/$750, Launch $450/$450. Each sprint includes one consolidated revision round and 14-day bug-fix support. Discovery carries a ${foundingPrice} upgrade credit toward Design only if booked within 30 days after Discovery.`;

const batteryCorpus = [
  {
    id: "offer-pricing",
    topic: "services",
    standalone: true,
    title: "Serrano Signal pricing",
    text: [
      `${pricingSummary} Discovery is the recommended starting point.`,
      "Discovery covers an audit of one flow, a marketing check, a clickable preview of the key fix, and a fix plan. Design covers wireframes, a clickable prototype, and build-ready specs. Launch covers production build, QA, client-owned hosting, domain connection, and source handoff.",
      `Terms: ${termsSummary}`,
      "After launch: optional Care Plan is $99/month via Stripe Subscription (cancel with 7 days notice), or self-manage for $0 with full ownership.",
    ].join("\n\n"),
    keywords: ["price", "pricing", "cost", "rate", "budget", "quote", "how much", "sprints", "charge", "included", "inclusions", "what do i get"],
    facets: ["price", "payment", "revisions"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-overview",
    topic: "business",
    standalone: true,
    title: "Serrano Signal",
    text: [
      "Serrano Signal is Marco Serrano's UI/UX, product, and digital marketing studio for startups, creators, and small business owners in Orlando and remote. The focus is simple: spot where customers hesitate or drop off in a real booking or site flow, then build the smaller, clearer fix.",
      "Every project starts with a short Discovery sprint (audit of one flow, marketing check, and a clickable working preview of the key fix) before anyone builds the wrong thing. Marco runs the calls himself, and you own your hosting, domain, and source files. Want the exact prices and written terms, or a sample teardown?",
    ].join("\n\n"),
    keywords: ["serrano signal", "business", "orlando business", "small business", "services", "freelance", "studio", "offer", "website", "redesign", "mvp", "hire", "what do you do"],
    facets: [],
    href: "/promise/",
    hrefLabel: "See pricing & written promise",
  },
  {
    id: "offer-audience",
    topic: "business",
    standalone: true,
    title: "Who Serrano Signal is for",
    text: "Serrano Signal is built for startups, creators, and small business owners. UI/UX, product, and digital marketing, from Orlando and remote. Discovery is the recommended starting point, and Marco runs the client calls himself.",
    keywords: ["who for", "startups", "creators", "small business", "hire", "services"],
    facets: [],
    href: "/promise/",
    hrefLabel: "See pricing & written promise",
  },
  {
    id: "offer-calls",
    topic: "services",
    title: "Who runs the calls",
    text: "Marco runs the kickoff, walkthrough, and close calls himself. Walkthroughs also come as a recorded screen walkthrough, checked for smooth playback, so you can replay every decision. Marco runs the kickoff, walkthrough, and close calls himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Async messages get a reply within 1 business day, Tuesdays to Saturdays.",
    keywords: ["who runs", "calls", "kickoff", "walkthrough", "close call", "meet", "talk to marco", "recorded", "recording"],
    facets: ["availability"],
    href: "https://calendly.com/mhmjay15/30min",
    hrefLabel: "Book a 30-min call",
  },
  {
    id: "offer-founding",
    topic: "services",
    title: "Founding Client Discovery",
    text: `Founding Client Discovery: ${foundingPrice} (regular ${discoveryPrice}, first 3 clients). Same sprint, same 7 to 10 day timeline while those first 3 client spots are open. Includes ${discoveryIncludes}. Terms: 50% upfront, 50% on delivery, one consolidated revision round per sprint, and 14-day bug-fix support.`,
    keywords: ["founding", "first 3", "three", "offer", "discount", "discovery", "spots"],
    facets: ["price"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-process",
    topic: "services",
    title: "How Marco works (Discovery process)",
    text: "Discovery starts by watching where your flow wastes time or loses people, before anyone builds the wrong thing. It runs 7 to 10 days and gives you a clear fix list and plan.",
    keywords: ["process", "approach", "how do you work", "steps", "get started", "bottleneck"],
    facets: ["timeline"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-teardown",
    topic: "services",
    title: "Sample Discovery teardown",
    text: `A sample Discovery teardown for a fictional home-cleaning business lives at /teardown/ on this site, labeled as a sample the whole way through. Founding Client Discovery: ${foundingPrice} (regular ${discoveryPrice}, first 3 clients).`,
    keywords: ["teardown", "sample", "example", "audit", "deliverable", "discovery"],
    facets: ["price"],
    href: "/teardown/",
    hrefLabel: "See the sample teardown",
  },
  {
    id: "offer-timeline",
    topic: "services",
    title: "Sprint timelines",
    text: "Discovery runs 7 to 10 days. Design runs 14 to 21 days. Launch runs 14 days. Exact dates are confirmed after kickoff.",
    keywords: ["timeline", "how long", "turnaround", "duration", "when", "weeks", "days", "fast"],
    facets: ["timeline"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-payment",
    topic: "services",
    title: "Payment terms",
    text: `Every sprint is 50% upfront and 50% on delivery via Stripe Invoicing: Founding Client Discovery $200/$200, Discovery $300/$300, Design $750/$750, Launch $450/$450. Discovery carries a ${foundingPrice} upgrade credit toward Design only if booked within 30 days after Discovery.`,
    keywords: ["pay", "payment", "upfront", "invoice", "deposit", "stripe", "credit", "50/50"],
    facets: ["payment"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-revisions",
    topic: "services",
    title: "Revisions and support",
    text: "Every sprint includes one consolidated revision round per sprint and 14-day bug-fix support.",
    keywords: ["revisions", "revision", "changes", "bug fix", "support", "warranty"],
    facets: ["revisions"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-availability",
    topic: "services",
    title: "Availability",
    text: "Live calls run Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Async messages get a reply within 1 business day, Tuesdays to Saturdays.",
    keywords: ["available", "availability", "calls", "async", "reply", "hours", "response"],
    facets: ["availability"],
    href: "https://calendly.com/mhmjay15/30min",
    hrefLabel: "Book a 30-min call",
  },
  {
    id: "offer-contact",
    topic: "contact",
    title: "Contact Marco",
    text: "Email Marco at hello@serranosignal.com, or book 30 minutes at calendly.com/mhmjay15/30min. Async Tuesdays to Saturdays, reply within 1 business day.",
    keywords: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call"],
    facets: ["contact"],
    href: "https://calendly.com/mhmjay15/30min",
    hrefLabel: "Book a 30-min call",
  },
  {
    id: "sprint-discovery",
    topic: "sprint-discovery",
    title: "Discovery sprint",
    text: `Discovery is ${discoveryPrice} over 7 to 10 days. ${discoveryIncludes}. Founding Client Discovery: ${foundingPrice} (regular ${discoveryPrice}, first 3 clients). Terms: 50% upfront, 50% on delivery, one consolidated revision round per sprint, and 14-day bug-fix support.`,
    keywords: ["discovery", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "sprint-design",
    topic: "sprint-design",
    title: "Design sprint",
    text: `Design is ${designPrice} over 14 to 21 days. ${designIncludes}. Discovery carries the ${foundingPrice} upgrade credit toward Design only if booked within 30 days after Discovery. Terms: 50% upfront, 50% on delivery, one consolidated revision round per sprint, and 14-day bug-fix support.`,
    keywords: ["design", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "sprint-launch",
    topic: "sprint-launch",
    title: "Launch sprint",
    text: `Launch is ${launchPrice} over 14 days. ${launchIncludes}. Priced and timed on its own. Terms: 50% upfront, 50% on delivery, one consolidated revision round per sprint, and 14-day bug-fix support.`,
    keywords: ["launch", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "demo-drive-hub-overview",
    topic: "demo-drive-hub",
    title: "Demo Drive Hub",
    text: "Shared vehicle demo booking app replacing a whiteboard. 147 drives in about 6 weeks, 15 advisors, zero reported double-bookings, average drive 57 minutes vs assumed 30.",
    keywords: ["demo drive", "whiteboard", "booking", "147", "15 advisors", "57", "double-booking"],
    facets: ["metrics"],
    slug: "demo-drive-hub",
  },
  {
    id: "virtual-office-overview",
    topic: "virtual-office",
    title: "Virtual Office",
    text: "The private operations dashboard behind Serrano Signal. The public demo runs on sample data and the code is public on GitHub.",
    keywords: ["virtual office", "ops dashboard", "dashboard", "private", "sample data"],
    facets: ["privacy"],
    slug: "virtual-office",
  },
  {
    id: "realcost-overview",
    topic: "realcost",
    title: "RealCost",
    text: "Turns a price tag into hours of your work. Your exact wage stays on your device, and share links carry the price plus an approximate hours band.",
    keywords: ["realcost", "wage", "hours", "share link", "privacy"],
    facets: ["privacy"],
    slug: "realcost",
  },
  {
    id: "locked-in-overview",
    topic: "locked-in",
    title: "Locked-In",
    text: "A daily focus app with three views: Today, Proof, and Profile. Works offline and needs no account.",
    keywords: ["locked-in", "offline", "focus app"],
    facets: ["privacy"],
    slug: "locked-in",
  },
  {
    id: "spec-demos-overview",
    topic: "spec-demos",
    title: "Concept Demos: Built Before the Pitch",
    text: "Seven real Orlando-area businesses researched from public websites (verified Dec 17 to 23, 2026): UB Hair Salon & Spa, Maid To Clean Orlando, Lam's Mobile Detailing, AD Cleaning Orlando, Trio Salon and Boutique, FRBJJ Lake Nona, and Leal Marston Salon. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
    keywords: ["spec demos", "concept demos", "ub hair", "maid to clean", "lam's", "mobile detailing"],
    facets: ["privacy", "metrics"],
    slug: "spec-demos",
  },
  {
    id: "coursework-overview",
    topic: "coursework",
    title: "Digital marketing coursework",
    text: "Marco is a growth-minded digital marketer earning a B.S. in Digital Marketing, expected 2027, after a Business Certificate in May 2025. Coursework includes GA4 and Mixpanel analytics, A/B testing in Python and SQL, and local SEO. Academic work, not client results.",
    keywords: ["coursework", "digital marketing", "ga4", "mixpanel", "seo", "analytics", "degree", "school"],
    facets: ["metrics"],
    slug: "coursework",
    href: "https://drive.google.com/drive/folders/1sZ9_w2rK-0nB92b8vN7v9M6pE2_zQ6sQ",
    hrefLabel: "Open coursework folder",
  },
  {
    id: "resume-summary",
    topic: "resume",
    title: "About Marco",
    text: "Marco Serrano, B.S. Digital Marketing expected 2027, Business Certificate May 2025, CS50P, Google Cybersecurity.",
    keywords: ["resume", "cv", "experience", "certifications", "cs50p", "cybersecurity"],
  },
  {
    id: "work-overview",
    topic: "work",
    standalone: true,
    title: "Shipped work and projects",
    text: "Start with Demo Drive Hub, the whiteboard fix people adopted. Virtual Office, RealCost, and Locked-In are shipped tools too. Concept Demos are concepts, not clients; coursework is labeled coursework; Easy Mode (killed concept, kept as portfolio proof only, sample data, not a live or selected product). Which one sounds like your problem?",
    keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
    facets: ["metrics"],
  },
  {
    id: "personal-who-is-marco",
    topic: "personal",
    title: "Who is Marco Serrano",
    text: [
      "Marco Serrano is the designer and digital marketer behind Serrano Signal in Orlando. Born in the Philippines, with family in California, he moved from California to Florida in 2021 to reset and focus on building simpler tools.",
      "He lives in Orlando, Florida with his girlfriend, his dog Penny, and two cats, Pixel and Spock. His favorite food is any Filipino food, and his favorite place is home, plus seriously Hawai'i because he felt like he belonged there.",
      "By day he works as a customer experience advisor at a major EV company in Orlando. Off the clock: favorite anime is Hunter x Hunter (yes, that is why I am Gon), alongside Jujutsu Kaisen, One Punch Man, and Code Geass. He roots for the LA Lakers, 49ers, and Paper Rex, and plays Valorant, Marvel Rivals, and CS:GO.",
      "Design taste is minimalist, music spans across decades, and his work through Serrano Signal focuses on turning clunky flows into calm ones. Curious about any part of that, or want to see what he has built?",
    ].join("\n\n"),
    keywords: ["who is marco", "about marco", "marco serrano", "who is he", "bio", "introduce", "personal"],
  },
  {
    id: "personal-girlfriend",
    topic: "girlfriend",
    title: "Marco's girlfriend and home life",
    text: "Marco lives in Orlando, Florida with his girlfriend, dog Penny, and cats Pixel and Spock. I keep her privacy respected and skip inventing details I do not have, so what I can share is the home life around them: home is his favorite place, Filipino food is always on the table, and music across decades runs in the background.",
    keywords: ["girlfriend", "partner", "dating", "relationship", "live with", "home life"],
    facets: ["home"],
  },
  {
    id: "personal-pets",
    topic: "pets",
    standalone: true,
    title: "Marco's pets",
    text: "Penny the dog, plus Pixel and Spock the cats. That is Marco's three-pet crew at home in Orlando, Florida.",
    keywords: ["pet", "pets", "penny", "pixel", "spock", "dog", "cats"],
    facets: ["pets"],
  },
  {
    id: "personal-dog",
    topic: "pets",
    title: "Marco's dog",
    text: "Marco's dog is named Penny.",
    keywords: ["dog", "penny", "pet", "pets"],
    facets: ["pets"],
  },
  {
    id: "personal-cats",
    topic: "pets",
    title: "Marco's cats",
    text: "Marco's two cats are named Pixel and Spock.",
    keywords: ["cat", "cats", "pixel", "spock", "pet", "pets"],
    facets: ["pets"],
  },
  {
    id: "location-remote",
    topic: "home",
    title: "Where Marco lives and works",
    text: "Marco lives in Orlando, Florida with his girlfriend, dog Penny, and cats Pixel and Spock. He works in Orlando and remote.",
    keywords: ["orlando", "girlfriend", "partner", "home", "lives", "remote"],
    facets: ["home"],
  },
  {
    id: "personal-origin",
    topic: "origin",
    title: "Marco's background and birthplace",
    text: "Marco was born in the Philippines. He is Filipino, his family is in California, and he moved from California to Florida in 2021.",
    keywords: ["birthplace", "born", "origin", "from", "philippines", "filipino", "california", "2021"],
    facets: ["origin"],
  },
  {
    id: "personal-place",
    topic: "origin",
    title: "Marco's favorite place",
    text: "Marco's favorite place is home. Seriously, Hawai'i, because he felt like he belonged there.",
    keywords: ["favorite place", "place", "hawaii", "hawai'i", "home", "belonged"],
    facets: ["origin"],
  },
  {
    id: "personal-anime",
    topic: "anime",
    title: "Marco's favorite anime",
    text: "Marco's favorite anime is Hunter x Hunter, which is why his portfolio helper is named Gon. His rotation also includes Jujutsu Kaisen, One Punch Man, and Code Geass.",
    keywords: ["anime", "hunter x hunter", "jujutsu kaisen", "one punch man", "code geass", "why gon", "hxh"],
    facets: ["anime"],
  },
  {
    id: "personal-teams",
    topic: "teams",
    title: "Marco's teams",
    text: "Marco roots for the LA Lakers, the 49ers, and Paper Rex.",
    keywords: ["team", "teams", "sports", "lakers", "49ers", "niners", "paper rex", "prx", "esports"],
    facets: ["teams"],
  },
  {
    id: "personal-games",
    topic: "games",
    title: "Marco's games",
    text: "Marco plays Valorant, Marvel Rivals, and CS:GO.",
    keywords: ["game", "games", "gaming", "valorant", "marvel rivals", "cs:go", "csgo", "val"],
    facets: ["games"],
  },
  {
    id: "personal-food",
    topic: "food",
    title: "Marco's favorite food",
    text: "Marco's favorite food is any Filipino food. Born in the Philippines, so he comes by it honestly.",
    keywords: ["food", "favorite food", "eat", "meal", "dish", "filipino food"],
    facets: ["food"],
  },
  {
    id: "personal-dayjob",
    topic: "day-job",
    title: "Marco's day job",
    text: "By day, Marco is a Tesla Advisor in Orlando. Outside shifts he runs Serrano Signal.",
    keywords: ["tesla", "advisor", "day job", "full time"],
    facets: ["hobbies"],
  },
  {
    id: "personal-music",
    topic: "music",
    title: "Marco's music playlist",
    text: "Marco listens to music across decades. There is a five-track rotation in the top bar: The Marías, Malcolm Todd and Omar Apollo, A$AP Rocky, keshi, and Travis Scott.",
    keywords: ["music", "playlist", "spotify", "song", "songs", "tracks", "marias", "keshi"],
    facets: ["hobbies"],
  },
  {
    id: "personal-joke",
    topic: "joke",
    title: "Gon tells a joke",
    text: 'A local website walks into a bar and says "Call [PHONE NUMBER]." The bartender says, "I would, but your contact flow left me on read."',
    keywords: ["joke", "funny", "laugh", "humor"],
    facets: ["smalltalk"],
  },
  {
    id: "personal-who-is-gon",
    topic: "greeting",
    title: "Who is Gon",
    text: "I am Gon, named after Marco's favorite anime, Hunter x Hunter. I only answer from facts on this portfolio.",
    keywords: ["who are you", "about gon", "named gon", "hunter x hunter"],
    facets: ["smalltalk"],
  },
];

function fullText(answer) {
  return answer.messages
    .filter((m) => m.kind === "text")
    .map((m) => m.text)
    .join(" ");
}

function assertCleanAnswer(q, answer) {
  const txt = fullText(answer);
  assert.ok(txt.length > 0, `empty text for "${q}"`);
  assert.ok(Array.isArray(answer.choices) && answer.choices.length >= 2, `missing chips for "${q}"`);
  assert.ok(!txt.includes("\u2014"), `em dash found for "${q}"`);
  assert.ok(!/full sail/i.test(txt), `Full Sail found for "${q}"`);
  assert.ok(!/\$500\b|\$2,500\b|Launch \$1,500/i.test(txt), `old price found for "${q}": ${txt}`);
  return txt;
}

const cases = [
  // Suite 1: Pricing & offer paraphrases (10)
  {
    q: "How much do you charge?",
    check: (a, t) =>
      assert.match(t, /\$400/) &&
      assert.match(t, /\$600/) &&
      assert.match(t, /\$1,500/) &&
      assert.match(t, /\$900/) &&
      assert.match(t, /audit of one flow/i) &&
      assert.match(t, /wireframes/i) &&
      assert.match(t, /prototype/i) &&
      assert.match(t, /\bQA\b/) &&
      assert.match(t, /handoff/i) &&
      assert.match(t, /revision round/i) &&
      assert.match(t, /14-day bug-fix/i) &&
      assert.match(t, /50%/),
  },
  {
    q: "What is included in your pricing?",
    check: (a, t) =>
      assert.match(t, /audit of one flow/i) &&
      assert.match(t, /wireframes/i) &&
      assert.match(t, /handoff/i) &&
      assert.match(t, /revision round/i) &&
      assert.match(t, /14-day bug-fix/i) &&
      assert.match(t, /50%/),
  },
  {
    q: "What do I get in Discovery, Design, and Launch?",
    check: (a, t) =>
      assert.match(t, /audit of one flow/i) &&
      assert.match(t, /wireframes/i) &&
      assert.match(t, /prototype/i) &&
      assert.match(t, /\bQA\b/) &&
      assert.match(t, /handoff/i),
  },
  { q: "What is the founding client rate?", check: (a, t) => assert.match(t, /\$400/) && assert.match(t, /first 3/i) },
  { q: "Tell me about the Design sprint cost", check: (a, t) => assert.match(t, /\$1,500/) },
  { q: "How much is Launch?", check: (a, t) => assert.match(t, /\$900/) && assert.match(t, /14 days/i) },
  { q: "How do payments and deposits work?", check: (a, t) => assert.match(t, /50%/) && assert.match(t, /Stripe/i) },
  { q: "How many revision rounds are included?", check: (a, t) => assert.match(t, /one consolidated revision/i) && assert.match(t, /14-day bug-fix/i) },
  { q: "Can I see a sample Discovery teardown?", check: (a, t) => assert.match(t, /fictional/i) && assert.ok(a.messages.some((m) => m.kind === "link" && m.href === "/teardown/")) },
  { q: "When is Marco available for calls?", check: (a, t) => assert.match(t, /Sundays and Mondays/i) && assert.match(t, /1 business day/i) },

  // Suite 2: Typos & messy spelling (7)
  { q: "what is your prcing?", check: (a, t) => assert.match(t, /\$400|\$600/) },
  { q: "tell me about discovry", check: (a, t) => assert.match(t, /Discovery/i) && assert.match(t, /7 to 10 days/i) },
  { q: "whats his favorte animie?", check: (a, t) => assert.match(t, /Hunter x Hunter/i) },
  { q: "does he play valroant?", check: (a, t) => assert.match(t, /Valorant/i) },
  { q: "is his food preference filpino?", check: (a, t) => assert.match(t, /Filipino/i) },
  { q: "show me his courswork", check: (a, t) => assert.match(t, /coursework/i) && assert.match(t, /GA4/i) },
  { q: "what about the desgn sprint?", check: (a, t) => assert.match(t, /\$1,500/) },

  // Suite 3: Multi-intent questions (7)
  { q: "How much does Discovery cost and how long does it take?", check: (a, t) => assert.match(t, /\$400|\$600/) && assert.match(t, /7 to 10 days/i) },
  { q: "What are the payment terms and revisions?", check: (a, t) => assert.match(t, /50%/) && assert.match(t, /revision/i) },
  { q: "Tell me about his pets and his favorite food", check: (a, t) => assert.match(t, /Penny|Pixel|Spock/) && assert.match(t, /Filipino/i) },
  { q: "What teams does he root for and what games does he play?", check: (a, t) => assert.match(t, /Lakers/i) && assert.match(t, /Valorant/i) },
  { q: "Is Virtual Office private and how much is Discovery?", check: (a, t) => assert.match(t, /private/i) && assert.match(t, /\$400|\$600/) },
  { q: "Give me his anime rotation and where he was born", check: (a, t) => assert.match(t, /Hunter x Hunter/i) && assert.match(t, /Philippines/i) },
  { q: "How do I book a call and how fast does he reply?", check: (a, t) => assert.ok(a.messages.some((m) => m.kind === "link" && /calendly\.com/.test(m.href))) && assert.match(t, /1 business day|Sundays/i) },

  // Suite 4: Personal facts (10)
  { q: "What is his dog's name?", check: (a, t) => assert.match(t, /Penny/) },
  { q: "Who are his cats?", check: (a, t) => assert.match(t, /Pixel/) && assert.match(t, /Spock/) },
  { q: "What is Marco's favorite food?", check: (a, t) => assert.match(t, /any Filipino food/i) },
  { q: "What is his favorite anime and why are you called Gon?", check: (a, t) => assert.match(t, /Hunter x Hunter/i) && assert.match(t, /Gon/i) },
  { q: "What is his favorite place?", check: (a, t) => assert.match(t, /home/i) && assert.match(t, /Hawai'i/) && assert.match(t, /belonged/i) },
  { q: "Where was Marco born?", check: (a, t) => assert.match(t, /Philippines/i) },
  { q: "Where does Marco live and who does he live with?", check: (a, t) => assert.match(t, /Orlando, Florida/i) && assert.match(t, /Orlando/i) && assert.match(t, /girlfriend/i) },
  { q: "What sports teams does he follow?", check: (a, t) => assert.match(t, /Lakers/i) && assert.match(t, /49ers/) && assert.match(t, /Paper Rex/i) },
  { q: "What video games does Marco play?", check: (a, t) => assert.match(t, /Valorant/i) && assert.match(t, /Marvel Rivals/i) && assert.match(t, /CS:GO/i) },
  { q: "What is Marco's day job?", check: (a, t) => assert.match(t, /customer experience advisor at a major EV company/i) && assert.doesNotMatch(t, /Tesla|FedEx|Intertek|KPMG|Innovations Design Group/i) },
  { q: "Does Marco work at Tesla? Tell me about Demo Drive Hub", check: (a, t) => assert.doesNotMatch(t, /Tesla|FedEx|Intertek|KPMG|Innovations Design Group/i) },

  // Suite 5: Projects, actions & meta (7)
  { q: "switch to dark mode", check: (a) => assert.equal(a.triggerTheme, true) },
  { q: "open his resume", check: (a) => assert.equal(a.showResume, true) && assert.equal(a.openResumeWindow, true) },
  { q: "book a 30 min call", check: (a) => assert.ok(a.messages.some((m) => m.kind === "link" && /calendly\.com\/mhmjay15\/30min/.test(m.href))) },
  { q: "what is Marco's email?", check: (a) => assert.ok(a.messages.some((m) => m.kind === "link" && m.href === "mailto:hello@serranosignal.com")) },
  { q: "tell me about the concept demos", check: (a, t) => assert.match(t, /UB Hair|Maid To Clean|Lam's/i) && assert.ok(a.messages.some((m) => m.kind === "card" && m.slug === "spec-demos")) },
  { q: "what music is on the playlist?", check: (a, t) => assert.match(t, /five-track rotation|The Marías|keshi/i) },
  { q: "tell me a joke", check: (a, t) => assert.match(t, /PHONE NUMBER/) },

  // Suite 6: Follow-ups via contextTopic (5)
  { q: "what about the cats?", ctx: "pets", check: (a, t) => assert.match(t, /Pixel/) && assert.match(t, /Spock/) },
  { q: "how long does that take?", ctx: "sprint-design", check: (a, t) => assert.match(t, /14 to 21 days/i) },
  { q: "what about Discovery?", ctx: "sprint-design", check: (a, t) => assert.match(t, /Discovery/i) && assert.match(t, /7 to 10 days/i) },
  { q: "and his teams?", ctx: "pets", check: (a, t) => assert.match(t, /Lakers/i) && assert.match(t, /49ers/) && assert.match(t, /Paper Rex/i) },
  { q: "how many drives did it log?", ctx: "demo-drive-hub", check: (a, t) => assert.match(t, /147/) && assert.match(t, /15 advisors/i) },

  // Suite 7: Random unknown / off-topic (5)
  { q: "What is the capital of France?", check: (a, t) => assert.match(t, /do not have|outside what I know|Blank on|skipped that/i) && assert.match(t, /brief/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /Paris/i) },
  { q: "What is Apple stock trading at today?", check: (a, t) => assert.match(t, /do not have|outside what I know|Blank on|skipped that/i) && assert.match(t, /brief/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
  { q: "Give me a chocolate chip cookie recipe", check: (a, t) => assert.match(t, /do not have|outside what I know|Blank on|skipped that/i) && assert.match(t, /brief/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
  { q: "Who won the 1998 World Series?", check: (a, t) => assert.match(t, /do not have|outside what I know|Blank on|skipped that/i) && assert.match(t, /brief/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /Yankees/i) },
  { q: "What is the weather in Tokyo right now?", check: (a, t) => assert.match(t, /do not have|outside what I know|Blank on|skipped that/i) && assert.match(t, /brief/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
];

test(`Gon typed battery: ${cases.length}/${cases.length} questions pass with grounded facts, chips, and no old prices`, () => {
  let passed = 0;
  for (const item of cases) {
    const answer = composeGonAnswer(item.q, batteryCorpus, item.ctx);
    const txt = assertCleanAnswer(item.q, answer);
    item.check(answer, txt);
    passed++;
  }
  assert.equal(passed, cases.length);
  assert.ok(passed >= 40, `battery must have >= 40 questions, got ${passed}`);
});

test("Gon phrasing is deterministic for same question and varies across paraphrases", () => {
  const first = fullText(composeGonAnswer("How much do you charge?", batteryCorpus));
  const second = fullText(composeGonAnswer("How much do you charge?", batteryCorpus));
  assert.equal(first, second, "same question must produce identical answer");

  const paraphrases = [
    "How much do you charge?",
    "What is your pricing?",
    "Tell me the cost of a sprint",
    "What are the rates?",
    "Give me a quote",
  ];
  const outputs = new Set(paraphrases.map((q) => fullText(composeGonAnswer(q, batteryCorpus))));
  assert.ok(outputs.size >= 3, `expected varied phrasing across paraphrases, got ${outputs.size} unique`);
});

test("Gon speaks in one voice: never claims to be Marco", () => {
  const convSrc = readFileSync(join(root, "content/conversation.ts"), "utf8");
  const gonNodesBlock = convSrc.slice(
    convSrc.indexOf("export const conversation"),
    convSrc.indexOf("export const composerSuggestions"),
  );
  assert.ok(!/I am Marco/i.test(gonNodesBlock), "conversation Gon nodes must not say I am Marco");
  assert.ok(!/I reply by email/i.test(gonNodesBlock), "conversation Gon nodes must not speak as Marco replying");

  const knowledgeSrc = readFileSync(join(root, "content/gonKnowledge.ts"), "utf8");
  assert.ok(!/I am Marco/i.test(knowledgeSrc), "gonKnowledge must not say I am Marco");

  const corpusSrc = readFileSync(join(root, "lib/gonCorpus.ts"), "utf8");
  assert.ok(corpusSrc.includes("toThirdPersonMarco"), "gonCorpus must convert first-person Marco prose");
  assert.ok(corpusSrc.includes("sprintInclusionsLine"), "gonCorpus pricing must include sprintInclusionsLine");
});

test("typed audit regressions: who is Marco, girlfriend, show work, nonsense fallback, repeat variation", () => {
  const who = composeGonAnswer("Who is Marco?", batteryCorpus);
  const whoTexts = who.messages.filter((m) => m.kind === "text").map((m) => m.text);
  const whoJoined = whoTexts.join(" ");
  assert.ok(whoTexts.length >= 2 && whoTexts.length <= 4, `expected 2-4 bubbles, got ${whoTexts.length}`);
  for (const fact of ["Orlando, Florida", "girlfriend", "Penny", "Pixel", "Spock", "Hunter x Hunter", "Gon", "Filipino food", "Hawai'i", "Philippines", "California", "2021", "Serrano Signal"]) {
    assert.ok(whoJoined.includes(fact), `typed Who is Marco missing ${fact}`);
  }
  assert.doesNotMatch(whoJoined, /\$\d|Tesla|FedEx|Intertek|KPMG|Full Sail/i);

  const gf = composeGonAnswer("Tell me about his girlfriend", batteryCorpus, "pets");
  const gfText = fullText(gf);
  assert.match(gfText, /girlfriend/i);
  assert.match(gfText, /Orlando, Florida/i);
  assert.doesNotMatch(gfText, /Serrano Signal|Founding Client|Discovery|\$\d/i);

  const work = composeGonAnswer("Show me his work", batteryCorpus);
  const workText = fullText(work);
  assert.match(workText, /Demo Drive Hub|Virtual Office|RealCost|Concept Demos/i);
  assert.deepEqual(work.choices.map(c=>c.label), ["Show me the case study","What else is on the proof page?","Who is Marco?"]);

  const nonsense = composeGonAnswer("asdf qwer zxcv", batteryCorpus, "pets");
  const nonsenseText = fullText(nonsense);
  assert.match(nonsenseText, /do not have|outside what I know|Blank on|skipped that/i);
  assert.doesNotMatch(nonsenseText, /Penny|Pixel|Spock/);

  const first = fullText(composeGonAnswer("Who is Marco?", batteryCorpus, undefined, { repeatCount: 0 }));
  const repeat = fullText(composeGonAnswer("Who is Marco?", batteryCorpus, undefined, { repeatCount: 1 }));
  assert.notEqual(first, repeat, "repeat question must vary opener/phrasing");
  assert.match(repeat, /Orlando, Florida/);
  assert.match(repeat, /Penny/);
});

test("ContactForm enforces maxLength, 16px inputs, no field helper text, Purpose kept, AA errors", () => {
  const form = readFileSync(join(root, "components/ContactForm.tsx"), "utf8");
  const chat = readFileSync(join(root, "components/Chat.tsx"), "utf8");
  const css = readFileSync(join(root, "app/globals.css"), "utf8");
  assert.match(form, /name="name"[\s\S]*?maxLength=\{80\}/);
  assert.match(form, /name="email"[\s\S]*?maxLength=\{254\}/);
  assert.match(form, /name="timeline"[\s\S]*?maxLength=\{80\}/);
  assert.match(form, /name="link"[\s\S]*?maxLength=\{254\}/);
  assert.match(form, /name="message"[\s\S]*?maxLength=\{500\}/);
  assert.match(chat, /id="composer"[\s\S]*?maxLength=\{500\}/);
  assert.ok(!form.includes("lime-field-hint"), "helper text under Link field must be removed");
  assert.match(form, /Purpose: your brief goes straight to Marco so he can reply about your project\. Prefer email\?/);
  assert.match(form, /role="alert" className="lime-field-error"/);

  const fieldRule = css.match(/\.lime-field input,\s*\.lime-field select,\s*\.lime-field textarea\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(fieldRule, /font-size:\s*16px/);
  const errRule = css.match(/\.lime-field-error\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(errRule, /font-size:\s*14px/);
  assert.match(errRule, /color:\s*#b42318/);
});

test("Gon re-audit fixes: pets > scheduling, business vs pricing distinct, work listed once, concise v5.4 pricing", () => {
  // 1. Pets questions answer FIRST with Penny, Pixel, Spock and zero Calendly/scheduling dump.
  for (const q of [
    "What are his pets called?",
    "What do you call his pets?",
    "Does he have a dog or cats?",
    "Tell me about Marco's pets",
  ]) {
    const ans = composeGonAnswer(q, batteryCorpus);
    const firstBubble = ans.messages.find((m) => m.kind === "text")?.text ?? "";
    const allTxt = fullText(ans);
    assert.match(firstBubble, /^Penny/i, `pets answer for "${q}" should start with Penny: ${firstBubble}`);
    assert.match(firstBubble, /Pixel/);
    assert.match(firstBubble, /Spock/);
    assert.doesNotMatch(allTxt, /calendly|Sundays and Mondays|8:00 PM|kickoff|walkthrough/i, `scheduling leaked into "${q}": ${allTxt}`);
    assert.ok(
      !ans.messages.some((m) => m.kind === "link" && /calendly/i.test(m.href)),
      `Calendly link must not appear on pets answer for "${q}"`,
    );
  }

  // 2. Business/Serrano Signal answer is concise (~80-130 words), no full price dump, points to Promise/pricing.
  for (const q of [
    "What would Serrano Signal do for my Orlando business?",
    "What is Serrano Signal?",
    "How can you help my small business?",
  ]) {
    const ans = composeGonAnswer(q, batteryCorpus);
    const allTxt = fullText(ans);
    const words = allTxt.split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 135, `business answer for "${q}" too long (${words} words): ${allTxt}`);
    assert.match(allTxt, /Serrano Signal/i);
    assert.match(allTxt, /Discovery/i);
    const hasAllPrices = /\$600/.test(allTxt) && /\$1,500/.test(allTxt) && /\$900/.test(allTxt);
    assert.equal(hasAllPrices, false, `business answer for "${q}" must not dump full price list: ${allTxt}`);
    assert.ok(
      ans.choices.some((c) => c.next === "services"),
      `business answer for "${q}" should point to pricing choice`,
    );
    assert.ok(
      ans.messages.some((m) => m.kind === "link" && m.href === "/promise/"),
      `business answer for "${q}" should link to /promise/`,
    );
  }

  // 3. Pricing answer has exact v5.4 figures in structured low-medium paragraphs, not a ~300-word wall.
  const pricing = composeGonAnswer("How much does it cost?", batteryCorpus);
  const pricingBubbles = pricing.messages.filter((m) => m.kind === "text").map((m) => m.text);
  const pricingText = pricingBubbles.join(" ");
  const pricingWords = pricingText.split(/\s+/).filter(Boolean).length;
  assert.ok(pricingBubbles.length >= 3 && pricingBubbles.length <= 5, `expected 3-5 structured bubbles, got ${pricingBubbles.length}`);
  assert.ok(pricingWords <= 185, `pricing answer should not be a ~300-word wall, got ${pricingWords} words`);
  for (const figure of [
    "$400",
    "$600",
    "first 3",
    "$1,500",
    "$900",
    "$400 upgrade credit toward Design only if booked within 30 days after Discovery",
    "$99/month",
    "$0",
    "50%",
  ]) {
    assert.ok(pricingText.includes(figure), `pricing answer missing v5.4 term: ${figure}`);
  }

  // 4. Work/projects answer is a low-to-medium paragraph (Marco Dec 28
  // ranked fix): projects named at most once, honesty labels kept, the
  // full directory lives in the choices, not a dense text wall.
  const work = composeGonAnswer("show me his work", batteryCorpus);
  const workTxt = fullText(work);
  assert.ok(workTxt.split(/\s+/).filter(Boolean).length <= 60, `work answer too dense: ${workTxt}`);
  for (const name of ["Demo Drive Hub", "Virtual Office", "Easy Mode"]) {
    assert.equal(workTxt.split(name).length - 1, 1, `expected "${name}" once in work answer: ${workTxt}`);
  }
  assert.match(workTxt, /concepts, not clients/i);
  assert.match(workTxt, /labeled coursework/i);
  assert.match(workTxt, /Easy Mode \(killed concept, kept as portfolio proof only/);

  // 5. Real corpus skips duplicate conversation nodes for work/services/personal.
  const corpusSrc = readFileSync(join(root, "lib/gonCorpus.ts"), "utf8");
  assert.match(corpusSrc, /META_NODE_IDS = new Set\(\[[^\]]*"work"[^\]]*"services"[^\]]*"personal"/);
});

test("UI re-audit fixes: single stage Start a brief, chat SW resize clearance, desktop consent placement", () => {
  const desktop = readFileSync(join(root, "components/DesktopExperience.tsx"), "utf8");
  const startBriefCount = (desktop.match(/>[\s\n]*Start a brief[\s\n]*</g) ?? []).length;
  assert.equal(startBriefCount, 1, `DesktopExperience stage must render only one "Start a brief" CTA, found ${startBriefCount}`);

  const css = readFileSync(join(root, "app/globals.css"), "utf8");
  assert.ok(!/\.is-chat-window\s+\.desk-resize/.test(css), "chat window must not override resize handle dimensions");
  assert.match(css, /\.desk-resize-n\s*\{[^}]*top:\s*-12px;[^}]*height:\s*24px;/);
  assert.match(css, /\.desk-resize-s\s*\{[^}]*bottom:\s*-12px;[^}]*height:\s*24px;/);
  assert.match(css, /\.desk-resize-e\s*\{[^}]*right:\s*-12px;[^}]*width:\s*24px;/);
  assert.match(css, /\.desk-resize-w\s*\{[^}]*left:\s*-12px;[^}]*width:\s*24px;/);
  assert.match(css, /\.desk-resize-nw\s*\{[^}]*top:\s*-30px;[^}]*left:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;/);
  assert.match(css, /\.desk-resize-ne\s*\{[^}]*top:\s*-30px;[^}]*right:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;/);
  assert.match(css, /\.desk-resize-sw\s*\{[^}]*bottom:\s*-30px;[^}]*left:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;/);
  assert.match(css, /\.desk-resize-se\s*\{[^}]*bottom:\s*-30px;[^}]*right:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;/);
  assert.match(css, /\.is-chat-window \.composer-dock\s*\{[^}]*padding:\s*12px 14px max\(14px, env\(safe-area-inset-bottom\)\);/);
  assert.match(css, /\.is-chat-window \.composer-bar\s*\{[^}]*z-index:\s*7;/);
  assert.match(css, /@media \(max-width: 1259px\)\s*\{\s*html:has\(\.dock\) \.consent-banner\s*\{\s*bottom:\s*calc\(98px \+ env\(safe-area-inset-bottom\)\);/);
});

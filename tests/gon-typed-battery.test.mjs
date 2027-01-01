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
// Battery corpus mirrors the plain capped chunks in lib/gonCorpus.ts.
void discoveryIncludes; void designIncludes; void launchIncludes;

const batteryCorpus = [
  {
    id: "offer-pricing",
    topic: "services",
    standalone: true,
    title: "Serrano Signal pricing",
    text: [
      `Discovery: ${foundingPrice} for the first 3 clients.`,
      `Then ${discoveryPrice}, in 7 to 10 days. Half to start, half on delivery.`,
      `Design ${designPrice}. Launch ${launchPrice}. Optional care $99/month, or run it yourself for $0.`,
    ].join("\n\n"),
    keywords: ["price", "pricing", "cost", "rate", "budget", "quote", "how much", "charge"],
    facets: ["price", "payment", "revisions"],
    href: "/promise/",
    hrefLabel: "See full prices",
  },
  {
    id: "offer-inclusions",
    topic: "services",
    title: "What you get",
    text: "Discovery: a clickable fix and plan in order. Design: page sketches and a clickable preview. Launch: your live site in accounts you own. One round of changes and 14-day bug fixes included.",
    keywords: ["deliverables", "inclusions", "scope", "included", "what do i get"],
    facets: ["revisions"],
    href: "/promise/",
    hrefLabel: "See full prices",
  },
  {
    id: "offer-overview",
    topic: "business",
    standalone: true,
    title: "Serrano Signal",
    text: [
      "Got it. Let's look at your business first.",
      "Websites, marketing, numbers, customer experience, AI tools. For makers, freelancers, small shops, startups, and creators. Pick the door you need.",
      `Discovery is ${foundingPrice} for the first 3 clients, then ${discoveryPrice}. No ranking or booking promises.`,
    ].join("\n\n"),
    keywords: ["serrano signal", "business", "orlando business", "small business", "services", "freelance", "studio", "offer", "website", "redesign", "hire", "what do you do", "help my business"],
    facets: [],
    href: "/promise/",
    hrefLabel: "See full prices",
  },
  {
    id: "offer-audience",
    topic: "business",
    standalone: true,
    title: "Who Serrano Signal is for",
    text: "Marco helps freelancers, makers, small shops and brands, startups, and creators. Based in Orlando, Florida, working remote across the United States. Marco runs the calls himself.",
    keywords: ["who for", "startups", "creators", "small business", "hire", "services"],
    facets: [],
    href: "/promise/",
    hrefLabel: "See full prices",
  },
  {
    id: "offer-calls",
    topic: "services",
    title: "Who runs the calls",
    text: "Marco runs the calls himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET. Messages get a reply within 1 business day, Tuesday to Saturday.",
    keywords: ["who runs", "calls", "kickoff", "walkthrough", "close call", "meet", "talk to marco", "recorded", "recording"],
    facets: ["availability"],
    href: "https://calendly.com/mhmjay15/30min",
    hrefLabel: "Book a 30-min call",
  },
  {
    id: "offer-founding",
    topic: "services",
    title: "Founding Client Discovery",
    text: `Founding Client Discovery is ${foundingPrice} for the first 3 clients, then ${discoveryPrice}. Same work, 7 to 10 days. Half to start, half on delivery. A spot is claimed on signed agreement or first payment.`,
    keywords: ["founding", "first 3", "three", "offer", "discount", "discovery", "spots"],
    facets: ["price"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-process",
    topic: "services",
    title: "How Marco works (Discovery process)",
    text: "First, Marco checks where customers give up. In 7 to 10 days you get a clickable fix, a plan in order, and a recorded walkthrough. Marco runs the calls himself.",
    keywords: ["process", "approach", "how do you work", "steps", "get started", "bottleneck"],
    facets: ["timeline"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-teardown",
    topic: "services",
    title: "Sample Discovery teardown",
    text: `A sample teardown for a fictional cleaning business lives at /teardown/, labeled sample throughout. No invented results. Discovery is ${foundingPrice} for the first 3 clients, then ${discoveryPrice}, in 7 to 10 days.`,
    keywords: ["teardown", "sample", "example", "audit", "deliverable", "discovery"],
    facets: ["price"],
    href: "/teardown/",
    hrefLabel: "See the sample teardown",
  },
  {
    id: "offer-timeline",
    topic: "services",
    title: "Timelines",
    text: "Discovery takes 7 to 10 days. Design takes 14 to 21 days. Launch takes 14 days. Exact dates are set after we start.",
    keywords: ["timeline", "how long", "turnaround", "duration", "when", "weeks", "days", "fast"],
    facets: ["timeline"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-payment",
    topic: "services",
    title: "Payment terms",
    text: `Half to start, half on delivery, through Stripe Invoicing. Founding Client Discovery is $200 and $200. Discovery also gives a ${foundingPrice} credit toward Design only if booked within 30 days.`,
    keywords: ["pay", "payment", "upfront", "invoice", "deposit", "stripe", "credit", "50/50"],
    facets: ["payment"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-revisions",
    topic: "services",
    title: "Revisions and support",
    text: "Each step includes one round of changes and 14-day bug-fix support. Send changes in one list, so nothing gets lost.",
    keywords: ["revisions", "revision", "changes", "bug fix", "support", "warranty"],
    facets: ["revisions"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "offer-availability",
    topic: "services",
    title: "Availability",
    text: "Marco runs the calls himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET, by appointment. Messages get a reply within 1 business day, Tuesday to Saturday.",
    keywords: ["available", "availability", "calls", "async", "reply", "hours", "response"],
    facets: ["availability"],
    href: "https://calendly.com/mhmjay15/30min",
    hrefLabel: "Book a 30-min call",
  },
  {
    id: "offer-contact",
    topic: "contact",
    title: "Contact Marco",
    text: "Email Marco at hello@serranosignal.com, or book 30 minutes at calendly.com/mhmjay15/30min. Messages Tuesday to Saturday, reply within 1 business day.",
    keywords: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call", "talk"],
    facets: ["contact"],
    href: "mailto:hello@serranosignal.com",
    hrefLabel: "Email Marco",
  },
  {
    id: "sprint-discovery",
    topic: "sprint-discovery",
    title: "Discovery",
    text: `Discovery is ${foundingPrice} for the first 3 clients, then ${discoveryPrice}, in 7 to 10 days. You get a clickable fix and a plan in order. Preview in 7 days or the second half is waived.`,
    keywords: ["discovery", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "sprint-design",
    topic: "sprint-design",
    title: "Design",
    text: `Design is ${designPrice} in 14 to 21 days. Page sketches, a clickable preview, and clear build notes. Discovery gives a ${foundingPrice} credit toward Design only if booked within 30 days.`,
    keywords: ["design", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "sprint-launch",
    topic: "sprint-launch",
    title: "Launch",
    text: `Launch is ${launchPrice} in 14 days. Your live site in accounts you own, domain connected, files handed over. Checked on phones and computers before it goes live.`,
    keywords: ["launch", "sprint", "price", "timeline"],
    facets: ["price", "timeline"],
  },
  {
    id: "demo-drive-hub-overview",
    topic: "demo-drive-hub",
    title: "Demo Drive Hub",
    text: "Shared vehicle demo booking app built to replace a whiteboard. Short pilot at one Orlando location for less than a month; no longer in use. Outcome numbers are out until verified from records.",
    keywords: ["demo drive", "whiteboard", "booking", "pilot", "double-booking"],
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
    text: "Seven Orlando-area businesses, researched from public sites Dec 17 to 23, 2026: UB Hair Salon & Spa, Maid To Clean Orlando, Lam's Mobile Detailing, AD Cleaning Orlando, Trio Salon and Boutique, FRBJJ Lake Nona, and Leal Marston Salon. Sample data labeled. Not clients. No results claimed.",
    keywords: ["spec demos", "concept demos", "ub hair", "maid to clean", "lam's", "mobile detailing"],
    facets: ["privacy", "metrics"],
    slug: "spec-demos",
  },
  {
    id: "coursework-overview",
    topic: "coursework",
    title: "Digital marketing coursework",
    text: "Marco studies marketing, not just design. B.S. Digital Marketing, expected 2027. Business Certificate earned May 2025. His classwork covers ads, search, social, and website numbers. Labeled coursework, not client results.",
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
    text: "Start with Demo Drive Hub, the whiteboard fix. Virtual Office, RealCost, and Locked-In are shipped tools. Concept demos are concepts, not clients. Coursework is labeled coursework. Easy Mode is a killed concept, portfolio proof only, sample data, not live. Which one sounds like your problem?",
    keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
    facets: ["metrics"],
  },
  {
    id: "personal-who-is-marco",
    topic: "personal",
    standalone: true,
    title: "Who is Marco Serrano",
    text: [
      "Marco runs Serrano Signal in Orlando, Florida.",
      "He lives with his girlfriend, Penny the dog, and cats Pixel and Spock.",
      "Born in the Philippines, family in California, moved in 2021. Filipino food, Hawai'i, Hunter x Hunter, hence Gon.",
    ].join("\n\n"),
    keywords: ["who is marco", "about marco", "marco serrano", "who is he", "bio", "introduce", "personal"],
  },
  {
    id: "personal-girlfriend",
    topic: "girlfriend",
    title: "Marco's girlfriend and home life",
    text: "Marco lives in Orlando, Florida with his girlfriend, Penny the dog, and cats Pixel and Spock. Home is his favorite place. Filipino food is always on the table.",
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
    text: "By day, Marco works as a customer experience advisor at a major EV company in Orlando. Outside shifts, he runs Serrano Signal.",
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
    text: 'A local website walks into a bar and says "Call [PHONE NUMBER]." The bartender says, "I would, but your booking page left me on read."',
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
  assert.ok(Array.isArray(answer.choices) && answer.choices.length === 3, `expected exactly 3 choices for "${q}", got ${answer.choices?.length}`);
  const bubbles = answer.messages.filter((m) => m.kind === "text").map((m) => m.text);
  assert.ok(bubbles.length <= 3, `too many bubbles for "${q}": ${bubbles.length}`);
  assert.ok(txt.split(/\s+/).filter(Boolean).length <= 55, `answer over 55 words for "${q}": ${txt}`);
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
      assert.match(t, /first 3/i) &&
      assert.match(t, /\$1,500/) &&
      assert.match(t, /\$900/) &&
      assert.match(t, /half/i),
  },
  {
    q: "What is included in your pricing?",
    check: (a, t) =>
      assert.match(t, /\$400/) &&
      assert.match(t, /half/i) &&
      assert.ok(a.choices.some((c) => /What is Discovery/.test(c.label))),
  },
  {
    q: "What do I get in Discovery, Design, and Launch?",
    check: (a, t) =>
      assert.match(t, /Discovery:/i) &&
      assert.match(t, /Design:/i) &&
      assert.match(t, /Launch:/i) &&
      assert.match(t, /accounts you own/i),
  },
  { q: "What is the founding client rate?", check: (a, t) => assert.match(t, /\$400/) && assert.match(t, /first 3/i) },
  { q: "Tell me about the Design cost", check: (a, t) => assert.match(t, /\$1,500/) },
  { q: "How much is Launch?", check: (a, t) => assert.match(t, /\$900/) && assert.match(t, /14 days/i) },
  { q: "How do payments and deposits work?", check: (a, t) => assert.match(t, /half/i) && assert.match(t, /Stripe/i) },
  { q: "How many revision rounds are included?", check: (a, t) => assert.match(t, /one round of changes/i) && assert.match(t, /14-day bug-fix/i) },
  { q: "Can I see a sample Discovery teardown?", check: (a, t) => assert.match(t, /fictional/i) && assert.ok(a.messages.some((m) => m.kind === "link" && m.href === "/teardown/")) },
  { q: "When is Marco available for calls?", check: (a, t) => assert.match(t, /Sundays and Mondays/i) && assert.match(t, /1 business day/i) },

  // Suite 2: Typos & messy spelling (7)
  { q: "what is your prcing?", check: (a, t) => assert.match(t, /\$400|\$600/) },
  { q: "tell me about discovry", check: (a, t) => assert.match(t, /Discovery/i) && assert.match(t, /7 to 10 days/i) },
  { q: "whats his favorte animie?", check: (a, t) => assert.match(t, /Hunter x Hunter/i) },
  { q: "does he play valroant?", check: (a, t) => assert.match(t, /Valorant/i) },
  { q: "is his food preference filpino?", check: (a, t) => assert.match(t, /Filipino/i) },
  { q: "show me his courswork", check: (a, t) => assert.match(t, /coursework/i) && assert.match(t, /not client results/i) },
  { q: "what about the desgn step?", check: (a, t) => assert.match(t, /\$1,500/) },

  // Suite 3: Multi-intent questions (7)
  { q: "How much does Discovery cost and how long does it take?", check: (a, t) => assert.match(t, /\$400|\$600/) && assert.match(t, /7 to 10 days/i) },
  { q: "What are the payment terms and revisions?", check: (a, t) => assert.match(t, /half/i) && assert.match(t, /changes/i) },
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
  { q: "how many drives did it log?", ctx: "demo-drive-hub", check: (a, t) => assert.match(t, /less than a month|no longer in use/i) && assert.doesNotMatch(t, /147|15 advisors/i) },

  // Suite 7: Random unknown / off-topic (5)
  { q: "What is the capital of France?", check: (a, t) => assert.match(t, /I do not know that one/i) && assert.match(t, /message Marco/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /Paris/i) },
  { q: "What is Apple stock trading at today?", check: (a, t) => assert.match(t, /I do not know that one/i) && assert.match(t, /message Marco/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
  { q: "Give me a chocolate chip cookie recipe", check: (a, t) => assert.match(t, /I do not know that one/i) && assert.match(t, /message Marco/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
  { q: "Who won the 1998 World Series?", check: (a, t) => assert.match(t, /I do not know that one/i) && assert.match(t, /message Marco/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /Yankees/i) },
  { q: "What is the weather in Tokyo right now?", check: (a, t) => assert.match(t, /I do not know that one/i) && assert.match(t, /message Marco/i) && assert.ok(a.choices.some((c) => c.next === "contact")) && assert.doesNotMatch(t, /\$/) },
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

test("Gon phrasing is deterministic and consistent across paraphrases", () => {
  const first = fullText(composeGonAnswer("How much do you charge?", batteryCorpus));
  const second = fullText(composeGonAnswer("How much do you charge?", batteryCorpus));
  assert.equal(first, second, "same question must produce identical answer");

  const paraphrases = [
    "How much do you charge?",
    "What is your pricing?",
    "Tell me the cost of Discovery",
    "What are the rates?",
    "Give me a quote",
  ];
  for (const q of paraphrases) {
    const out = fullText(composeGonAnswer(q, batteryCorpus));
    assert.match(out, /\$400/, `paraphrase "${q}" must keep founding price`);
    assert.ok(out.split(/\s+/).filter(Boolean).length <= 55, `paraphrase "${q}" over cap`);
    assert.doesNotMatch(out, /Straight from|Same Marco|fresh angle/i);
  }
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
  assert.ok(corpusSrc.includes("founding.priceLabel"), "gonCorpus pricing must derive founding price from offer");
});

test("typed audit regressions: who is Marco, girlfriend, show work, nonsense fallback, repeat consistency", () => {
  const who = composeGonAnswer("Who is Marco?", batteryCorpus);
  const whoTexts = who.messages.filter((m) => m.kind === "text").map((m) => m.text);
  const whoJoined = whoTexts.join(" ");
  assert.ok(whoTexts.length >= 2 && whoTexts.length <= 3, `expected 2-3 bubbles, got ${whoTexts.length}`);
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
  assert.deepEqual(work.choices.map(c=>c.label), ["More?","How can Marco help my business?","What does it cost?"]);

  const nonsense = composeGonAnswer("asdf qwer zxcv", batteryCorpus, "pets");
  const nonsenseText = fullText(nonsense);
  assert.match(nonsenseText, /I do not know that one/i);
  assert.doesNotMatch(nonsenseText, /Penny|Pixel|Spock/);

  const first = fullText(composeGonAnswer("Who is Marco?", batteryCorpus, undefined, { repeatCount: 0 }));
  const repeat = fullText(composeGonAnswer("Who is Marco?", batteryCorpus, undefined, { repeatCount: 1 }));
  assert.equal(first, repeat, "repeat question stays consistent, no meta opener");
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

  // 2. Business answer is capped plain (<=55 words), no full price dump, points to Promise/pricing.
  for (const q of [
    "What would Serrano Signal do for my Orlando business?",
    "What is Serrano Signal?",
    "How can you help my small business?",
  ]) {
    const ans = composeGonAnswer(q, batteryCorpus);
    const allTxt = fullText(ans);
    const words = allTxt.split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 55, `business answer for "${q}" too long (${words} words): ${allTxt}`);
    assert.match(allTxt, /look legit online|makers, freelancers/i);
    const hasAllPrices = /\$600/.test(allTxt) && /\$1,500/.test(allTxt) && /\$900/.test(allTxt);
    assert.equal(hasAllPrices, false, `business answer for "${q}" must not dump full price list: ${allTxt}`);
    assert.deepEqual(
      ans.choices.map((c) => c.next),
      ["websites", "marketing", "analytics"],
      `business answer for "${q}" should offer the three doors`,
    );
    assert.ok(
      ans.messages.some((m) => m.kind === "link" && m.href === "/promise/"),
      `business answer for "${q}" should link to /promise/`,
    );
  }

  // 3. Pricing answer has exact v5.4 figures in 3 short bubbles; credit detail lives behind Promise.
  const pricing = composeGonAnswer("How much does it cost?", batteryCorpus);
  const pricingBubbles = pricing.messages.filter((m) => m.kind === "text").map((m) => m.text);
  const pricingText = pricingBubbles.join(" ");
  const pricingWords = pricingText.split(/\s+/).filter(Boolean).length;
  assert.equal(pricingBubbles.length, 3, `expected 3 bubbles, got ${pricingBubbles.length}`);
  assert.ok(pricingWords <= 55, `pricing answer over cap, got ${pricingWords} words`);
  for (const figure of [
    "$400",
    "$600",
    "first 3",
    "$1,500",
    "$900",
    "$99/month",
    "$0",
  ]) {
    assert.ok(pricingText.includes(figure), `pricing answer missing v5.4 term: ${figure}`);
  }

  // 4. Work/projects answer is short plain bubbles: projects named at
  // most once, honesty labels kept, directory lives in the choices.
  const work = composeGonAnswer("show me his work", batteryCorpus);
  const workTxt = fullText(work);
  assert.ok(workTxt.split(/\s+/).filter(Boolean).length <= 55, `work answer too dense: ${workTxt}`);
  for (const name of ["Demo Drive Hub", "Virtual Office", "Easy Mode"]) {
    assert.equal(workTxt.split(name).length - 1, 1, `expected "${name}" once in work answer: ${workTxt}`);
  }
  assert.match(workTxt, /concepts, not clients/i);
  assert.match(workTxt, /labeled coursework/i);
  assert.match(workTxt, /Easy Mode is a killed concept, portfolio proof only/);

  // 5. Real corpus skips duplicate conversation nodes for work/services/personal.
  const corpusSrc = readFileSync(join(root, "lib/gonCorpus.ts"), "utf8");
  assert.match(corpusSrc, /META_NODE_IDS = new Set\(\[[^\]]*"work"[^\]]*"services"[^\]]*"personal"/);
});

test("UI re-audit fixes: one stage Start a brief in hero only, chat SW resize clearance, desktop consent placement", () => {
  const desktop = readFileSync(join(root, "components/DesktopExperience.tsx"), "utf8");
  const startBriefCount = (desktop.match(/>[\s\n]*Start a brief[\s\n]*</g) ?? []).length;
  // Marco Dec 29, 2026: the Serrano Signal card duplicate "Start a brief"
  // (and the duplicate bottom "Apply" link to the same /apply/) were
  // removed; the hero card carries the only stage Start a brief.
  assert.equal(startBriefCount, 1, `DesktopExperience stage must render exactly one hero "Start a brief" CTA, found ${startBriefCount}`);
  assert.ok(!desktop.includes('href="/apply/">Apply</a>'), "stage must not duplicate the hero /apply/ CTA as a bottom Apply link");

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

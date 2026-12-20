import { founding, foundingOffer, getSprint, offer, pricingLine, sprintInclusionsLine } from "./offer";
import type { Project } from "./projects";

export { foundingOffer };

export type NodeId =
  | "start"
  | "about"
  | "personal"
  | "work"
  | "services"
  | Project["slug"]
  | "resume"
  | "contact"
  | "thanks"
  | "returning"
  | "fallback";

export type Message =
  | { kind: "text"; text: string }
  | { kind: "card"; slug: Project["slug"] }
  | { kind: "form" }
  | { kind: "link"; label: string; href: string };

export type Choice = { label: string; next: NodeId; event?: string };
export type ConversationNode = {
  id: NodeId;
  messages: Message[];
  choices: Choice[];
  followUps?: Choice[];
};

const projectNode = (id: Project["slug"], title: string, blurb: string): ConversationNode => ({
  id,
  messages: [
    { kind: "text", text: `Here is ${title}.` },
    { kind: "text", text: blurb },
    { kind: "card", slug: id },
  ],
  choices: [
    { label: "See another project", next: "work" },
    { label: "Send a brief", next: "contact" },
  ],
});

export const conversation: Record<NodeId, ConversationNode> = {
  start: {
    id: "start",
    messages: [
      {
        kind: "text",
        text: "Hey, I am Gon. I answer from Marco's portfolio only, keep the facts honest, and crack a light joke when the booking flow deserves it.",
      },
      {
        kind: "text",
        text: `Marco runs Serrano Signal: UI/UX, product, and digital marketing in Orlando and remote. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients), ${founding.timelineLabel}.`,
      },
    ],
    choices: [
      { label: "See pricing", next: "services" },
      { label: "See shipped work", next: "work" },
      { label: "Send a brief", next: "contact" },
    ],
    followUps: [
      { label: "Ask about Marco", next: "personal" },
      { label: "Concept demos", next: "spec-demos" },
    ],
  },
  about: {
    id: "about",
    messages: [
      {
        kind: "text",
        text: "Marco Serrano is based in Orlando, working toward a B.S. in Digital Marketing (expected 2027). He designs and builds simpler websites and tools that fix real day-to-day bottlenecks.",
      },
      {
        kind: "text",
        text: "Most projects start the same way: watching real people get stuck, work around clunky screens, or repeat the same manual step five times a shift. Once you see the real snag, the tool usually gets smaller, not bigger.",
      },
      {
        kind: "text",
        text: `Client work runs through Serrano Signal. ${pricingLine} Discovery is the recommended starting point.`,
      },
    ],
    choices: [
      { label: "See pricing", next: "services" },
      { label: "See shipped work", next: "work" },
      { label: "Send a brief", next: "contact" },
    ],
    followUps: [{ label: "More personal context", next: "personal" }],
  },
  personal: {
    id: "personal",
    messages: [
      {
        kind: "text",
        text: "Quick snapshot of Marco outside the Figma canvas: born in the Philippines, family in California, moved from California to Florida in 2021. Now based in Lee Vista, Orlando with his girlfriend, dog Penny, and cats Pixel and Spock.",
      },
      {
        kind: "text",
        text: "By day he works as a customer experience advisor at a major EV company in Orlando. Off the clock: favorite anime Hunter x Hunter (yes, that is why I am Gon), plus Jujutsu Kaisen, One Punch Man, and Code Geass. LA Lakers, 49ers, Paper Rex, Valorant, Marvel Rivals, and CS:GO.",
      },
      {
        kind: "text",
        text: "Favorite food: any Filipino food. Favorite place: home, and seriously Hawai'i, because he felt like he belonged there. Design taste is minimalist, music spans across decades. Ask me about any of it, or pivot straight back to work.",
      },
    ],
    choices: [
      { label: "See concept demos", next: "spec-demos" },
      { label: "See shipped work", next: "work" },
      { label: "See pricing", next: "services" },
      { label: "Send a brief", next: "contact" },
    ],
  },
  work: {
    id: "work",
    messages: [
      {
        kind: "text",
        text: "Selected work, in order: Demo Drive Hub, Virtual Office, RealCost, Locked-In, Easy Mode, Concept Demos: Built Before the Pitch, The Shape of AI Anxiety, and digital marketing coursework. Live tools first, concept demos and coursework labeled plainly.",
      },
    ],
    choices: [
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "Virtual Office", next: "virtual-office" },
      { label: "RealCost", next: "realcost" },
      { label: "Locked-In", next: "locked-in" },
      { label: "Easy Mode", next: "easy-mode" },
      { label: "Concept demos (3 local businesses)", next: "spec-demos" },
      { label: "The Shape of AI Anxiety", next: "the-shape-of-ai-anxiety" },
      { label: "Digital marketing coursework", next: "coursework" },
    ],
    followUps: [{ label: "Gon, this portfolio (archive)", next: "gon" }],
  },
  services: {
    id: "services",
    messages: [
      { kind: "text", text: offer.oneLiner },
      {
        kind: "text",
        text: `${pricingLine} Discovery is the recommended starting point. ${sprintInclusionsLine}`,
      },
      {
        kind: "text",
        text: `${offer.terms.paymentSummary} ${offer.terms.summary}`,
      },
      {
        kind: "text",
        text: "Digital marketing is built into the measurement: GA4 and Mixpanel analytics, A/B testing, local SEO, and campaigns, from Marco's B.S. Digital Marketing coursework (expected 2027), labeled academic practice rather than client results.",
      },
      { kind: "text", text: offer.availability.summary },
      { kind: "link", label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
    choices: [
      { label: "Send a brief", next: "contact" },
      { label: "See shipped work", next: "work" },
    ],
  },
  "demo-drive-hub": projectNode(
    "demo-drive-hub",
    "Demo Drive Hub",
    "A shared vehicle booking app that replaced a dry-erase whiteboard, piloted at one Orlando location and presented to two more. Booking dropped from 3 to 5 minutes to 30 to 60 seconds: 147 drives in about 6 weeks, 15 advisors, zero reported double-bookings.",
  ),
  "virtual-office": projectNode(
    "virtual-office",
    "Virtual Office",
    "The private Serrano Signal operations dashboard for clients, projects, and daily work. The public demo runs on sample data and the code is public on GitHub.",
  ),
  realcost: projectNode(
    "realcost",
    "RealCost",
    "Turns a price into hours of your work. Your exact wage stays on your device. Share links carry the price plus an approximate hours band, and limited allowlisted usage events go to first-party analytics. No account.",
  ),
  "locked-in": projectNode(
    "locked-in",
    "Locked-In",
    "An offline daily focus app with three views: Today, Proof, and Profile. Built for finishing a block, not sorting a list.",
  ),
  "easy-mode": projectNode(
    "easy-mode",
    "Easy Mode",
    "A live neighborhood rewards club concept: customers earn shared points for off-peak visits, preorders, and direct pickup, verified by sample QR codes, and local businesses pay $0 until extra sales or savings are verified. Customer and business views share one state. All sample data, no clients or revenue claimed.",
  ),
  "spec-demos": projectNode(
    "spec-demos",
    "Concept Demos: Built Before the Pitch",
    "Three real Orlando-area businesses researched from public websites (verified Dec 17 to 18, 2026), three working concept demos built speculatively before any pitch: UB Hair Salon & Spa, Maid To Clean Orlando, and Lam's Mobile Detailing. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
  ),
  "the-shape-of-ai-anxiety": projectNode(
    "the-shape-of-ai-anxiety",
    "The Shape of AI Anxiety",
    "An interactive essay examining deepfakes, language models, and synthetic media. Focused on what breaks when visual proof stops being reliable.",
  ),
  coursework: projectNode(
    "coursework",
    "Digital Marketing Coursework",
    "Digital marketing coursework: GA4 and Mixpanel analytics with KPI and SMART goals, A/B testing in Python and SQL, local SEO citations, campaign development, social media strategy, an affiliate marketing business plan, and a psychological audit of five AI SaaS landing pages, in a shared folder. Academic work, not client results.",
  ),
  gon: projectNode(
    "gon",
    "Gon (this portfolio)",
    "A desktop-style portfolio with movable windows, a centered stage, and answers that stay inside the facts on this site. Archive piece.",
  ),
  resume: {
    id: "resume",
    messages: [
      {
        kind: "text",
        text: "Here is the resume. Serrano Signal, product tooling, operations, data analysis, CS50P and Google Cybersecurity, and a B.S. in Digital Marketing (expected 2027) plus a Business Certificate (May 2025). Use Print / Save PDF at the top if you want a clean copy.",
      },
    ],
    choices: [
      { label: "See shipped work", next: "work" },
      { label: "Send a brief", next: "contact" },
    ],
  },
  contact: {
    id: "contact",
    messages: [
      {
        kind: "text",
        text: `Send a brief: your starting point (Discovery, Design, or Launch, or not sure), your timeline, a link if you have one, and the problem. This goes straight to Marco at ${offer.email}, not the script. ${offer.availability.asyncLabel}.`,
      },
      { kind: "form" },
    ],
    choices: [
      { label: "See pricing first", next: "services" },
      { label: "Back to projects", next: "work" },
    ],
  },
  thanks: {
    id: "thanks",
    messages: [
      {
        kind: "text",
        text: "Got it, passed that straight to Marco. He replies by email first, or you can grab 30 minutes on Calendly if talking live is easier.",
      },
      {
        kind: "link",
        label: "Book a 30-min call",
        href: offer.calendlyUrl,
      },
    ],
    choices: [{ label: "Back to projects", next: "work" }],
  },
  returning: {
    id: "returning",
    messages: [
      {
        kind: "text",
        text: `Welcome back. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients). Pick up where you left off or jump straight to pricing.`,
      },
    ],
    choices: [
      { label: "See pricing", next: "services" },
      { label: "Browse projects", next: "work" },
      { label: "Ask about Marco", next: "personal" },
      { label: "Send a brief", next: "contact" },
    ],
  },
  fallback: {
    id: "fallback",
    messages: [
      {
        kind: "text",
        text: "I only answer from Marco's real portfolio facts, so I am skipping the guesswork on that one. Ask about Founding Client Discovery pricing, concept demos, shipped work, the resume, or Marco's pets, anime rotation, teams, and games.",
      },
    ],
    choices: [
      { label: "See pricing", next: "services" },
      { label: "Concept demos", next: "spec-demos" },
      { label: "Ask about Marco", next: "personal" },
      { label: "Send a brief", next: "contact" },
    ],
  },
};

export const composerSuggestions: { label: string; next: NodeId }[] = [
  { label: "Pricing", next: "services" },
  { label: "Concept demos", next: "spec-demos" },
  { label: "Ask about Marco", next: "personal" },
  { label: "Shipped work", next: "work" },
  { label: "Send a brief", next: "contact" },
  { label: "Resume", next: "resume" },
];

export const uiCopy = {
  everything: "Everything",
  menuTitle: "Everything",
  close: "Close",
  composerPlaceholder: "Ask about pricing, concept demos, or Marco (pets, anime, teams...)",
  send: "Send",
  privacy:
    "This site uses Google Analytics 4 to count page views and actions like pricing views and brief submissions, only after you accept analytics. No personal information is sent in analytics events, nothing is sold, and declining, Do Not Track, or Global Privacy Control means analytics never loads.",
  suggestionsLabel: "Try asking",
  headerSubtitle: `${offer.brand} · ${offer.locationLabel}`,
  pricingLabel: "Pricing",
  nowBooking: "Now booking Discovery",
  form: {
    name: "Name",
    email: "Email",
    message: "Project",
    startingPoint: "Starting point",
    startingPointOptions: ["Discovery", "Design", "Launch", "Not sure yet"],
    timeline: "Timeline",
    timelinePlaceholder: "When do you want this live?",
    link: "Link (optional)",
    linkPlaceholder: "Your site or product, if you have one",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    messagePlaceholder:
      "Starting point (Discovery, Design, Launch, or not sure), your timeline, a link if you have one, and the problem you want fixed",
    send: "Send message",
    sending: "Sending...",
    error: "That did not go through. Use the direct email link below instead.",
    success: "Message received. Marco will follow up by email, or you can book 30 minutes directly.",
    fallback: "Email me instead",
    bookCall: "Book a call",
    skipForm: "Rather talk live?",
    bookDirect: "Book a 30-min call directly.",
    cleanBriefs: "Specific briefs get faster answers.",
    directFallback: "Email me directly or grab 30 minutes on Calendly.",
  },
  email: offer.email,
  calendly: offer.calendlyUrl,
  resume: "/resume",
  socialsHeading: "Socials",
  navHeading: "Navigate",
};

export const desktopCopy = {
  loading: "Starting Gon",
  loadingDetail: "Loading portfolio",
  skipLoading: "Skip intro",
  menu: "Portfolio",
  window: "Gon",
  dock: "Portfolio apps",
  minimize: "Minimize window",
  maximize: "Enter full screen",
  restore: "Exit full screen",
  close: "Close window",
  desktopChat: "Open Gon",
  notesTitle: "About me",
  notesLabel: "Notes",
  projectsTitle: "Projects",
  projectsIntro: "Real bottlenecks, simpler tools, and live links. Open whichever problem looks familiar.",
  contactTitle: "Message me",
  contactIntro: `Tell me what is slowing things down, roughly when you want it fixed, and a link if you have one. Not sure which sprint fits? Pick "Not sure" and we will sort it out together. This goes straight to Marco at ${offer.email}, not Gon.`,
  backToProjects: "Back to projects",
  caseStudy: "Case study",
  discussCta: "Discuss a similar problem",
  openLive: "Open live project",
  hero: {
    eyebrow: `${offer.brand} · ${offer.locationLabel}`,
    subline: `UI/UX, product, and digital marketing for ${offer.audience}.`,
    offerLine: `Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients, ${founding.timelineLabel}).`,
    primaryCta: "Send a brief",
    secondaryCta: "See pricing and process",
  },
  apps: {
    chat: "Gon",
    work: "Projects",
    about: "Notes",
    contact: "Message",
    resume: "Resume",
    theme: "Change theme",
  },
};

export const socialLinks = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/marco-serrano25/" },
  { id: "github", label: "GitHub", href: "https://github.com/marcoserrano21" },
  { id: "figma", label: "Figma", href: "https://www.figma.com/@marcoserrano2" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/maaaaarrcoooo/" },
  { id: "x", label: "X", href: "https://x.com/marco_x0001" },
] as const;

export type NoteBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string };

export type DesktopNote = {
  id: string;
  title: string;
  readTime?: string;
  blocks: NoteBlock[];
};

export const desktopNotes: DesktopNote[] = [
  {
    id: "services",
    title: "Serrano Signal",
    readTime: "2 min read",
    blocks: [
      {
        kind: "paragraph",
        text: `${offer.oneLiner} Discovery is the recommended starting point.`,
      },
      { kind: "heading", text: `Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients)` },
      {
        kind: "paragraph",
        text: `Want to see how a real sprint starts? Start with Founding Client Discovery, ${founding.priceLabel}. Regular price is ${founding.regularPriceLabel} after the first ${founding.spots} clients, same ${founding.timelineLabel} timeline. What you get: ${getSprint("discovery").includes}. Discovery also carries the ${offer.terms.upgradeCreditLabel}.`,
      },
      { kind: "heading", text: `Design: ${getSprint("design").priceLabel} (${getSprint("design").timelineLabel})` },
      {
        kind: "paragraph",
        text: "Wireframes through a clickable prototype and build-ready specs for one core flow, priced and timed up front so you can plan around it instead of waiting on a quote.",
      },
      { kind: "heading", text: `Launch: ${getSprint("launch").priceLabel} (${getSprint("launch").timelineLabel})` },
      {
        kind: "paragraph",
        text: "Build support, testing, and handoff for an approved design. The last step gets its own price and timeline, not a surprise at the end.",
      },
      { kind: "heading", text: "Digital marketing, measured" },
      {
        kind: "paragraph",
        text: "Marco is a growth-minded digital marketer as well as a product designer: GA4 and Mixpanel analytics with KPI and SMART goals, A/B testing in Python and SQL, local SEO and citations, campaign planning, and social media strategy. That training is coursework and academic practice, labeled as such, and it shapes how every sprint is measured: record the starting number first, ship the fix, then check what moved. No invented client marketing results.",
      },
      { kind: "heading", text: "Terms, in the open" },
      {
        kind: "paragraph",
        text: `${offer.terms.paymentSummary} ${offer.terms.summary} Exact dates are confirmed after kickoff.`,
      },
      { kind: "heading", text: "Availability" },
      {
        kind: "paragraph",
        text: `${offer.availability.summary} Email ${offer.email} or book at ${offer.calendlyLabel}.`,
      },
      {
        kind: "paragraph",
        text: "Want to see the deliverable first? A sample Discovery teardown for a fictional business lives at /teardown/ on this site, labeled as a sample the whole way through, with no invented client results.",
      },
      {
        kind: "paragraph",
        text: "Send a brief from Message with your starting point, timeline, a link if you have one, and the problem. Specific briefs get faster answers.",
      },
    ],
  },
  {
    id: "about",
    title: "About me",
    readTime: "2 min read",
    blocks: [
      {
        kind: "paragraph",
        text: "Most bad tools fail because nobody watched the person using them. In 2023, half my week in a lab and operations role was repetitive tracking. It felt like emptying the ocean with a spoon.",
      },
      {
        kind: "paragraph",
        text: "I stopped accepting the broken process and started building cleaner templates and small dashboards. That was the first time I noticed I like turning messy routines into calm systems.",
      },
      { kind: "heading", text: "The insight" },
      {
        kind: "paragraph",
        text: "That moment stuck with me: most clunky routines are not a people problem, they are a setup problem. When the screen matches how someone already thinks, the busywork drops fast.",
      },
      {
        kind: "paragraph",
        text: "My path here was not a straight line. I am Filipino, my family is in California, and moving from California to Florida in 2021 meant trading earthquakes for humidity, which ended up being the reset I needed to rethink what I actually wanted to build.",
      },
      {
        kind: "paragraph",
        text: "In 2024 I tested the waters with a Business Certificate, earned May 2025. It was useful, just too safe. In 2025, while doing analytical work and watching AI tools reshape everyday operations, I committed to a B.S. in Digital Marketing (expected 2027) so analytics, campaigns, strategy, and interface design could sit under one roof.",
      },
      { kind: "heading", text: "From observing friction to shipping fixes" },
      {
        kind: "paragraph",
        text: "Working on a high-volume automotive retail floor sharpened that instinct fast. Every day you see real hesitation, communication gaps, and clunky workarounds up close.",
      },
      {
        kind: "paragraph",
        text: "When vehicle demo bookings kept stalling on a dry-erase whiteboard, I built Demo Drive Hub as one shared booking app. It piloted at one Orlando location and was presented to two more. Booking dropped from 3 to 5 minutes to 30 to 60 seconds: 147 drives in about 6 weeks, 15 advisors onboarded in 2 weeks, zero reported double-bookings, and drives that actually averaged 57 minutes vs the assumed 30.",
      },
      {
        kind: "paragraph",
        text: "That build changed how I see my own work. Data is useless if the screen feels like filing taxes, and clean UI is useless if it ignores how people behave ten seconds before they click.",
      },
      { kind: "heading", text: "What comes next" },
      {
        kind: "paragraph",
        text: `Client work now runs through Serrano Signal: Discovery, Design, and Launch sprints with prices in the open. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients). By 2031 I want to lead a product team that turns messy information into simple tools. Until then I keep shipping the smaller fix.`,
      },
      {
        kind: "paragraph",
        text: "Off the clock, I live in Lee Vista, Orlando with my girlfriend, dog Penny, and cats Pixel and Spock. I watch the LA Lakers, 49ers, and Paper Rex, play Valorant, Marvel Rivals, and CS:GO, listen to music across decades, and rotate through Jujutsu Kaisen, Hunter x Hunter, One Punch Man, and Code Geass. Good systems work better when the person building them is not burned out.",
      },
    ],
  },
  {
    id: "now",
    title: "Right now",
    readTime: "1 min read",
    blocks: [
      {
        kind: "paragraph",
        text: "My week runs on tight blocks and realistic energy, not hustle theater.",
      },
      {
        kind: "paragraph",
        text: "Tuesday through Saturday I work on a fast-paced retail operations floor in Orlando. That daily exposure to real customer behavior is still the best product research I have.",
      },
      {
        kind: "paragraph",
        text: "Digital marketing coursework hits every Wednesday and Sunday at 11:59 PM. I plan build sessions around those deadlines and protect sleep, because tired design decisions always turn into weird layout bugs later.",
      },
      {
        kind: "paragraph",
        text: `Serrano Signal is booking now. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients). ${offer.availability.summary}`,
      },
    ],
  },
  {
    id: "principles",
    title: "How I work",
    readTime: "1 min read",
    blocks: [
      {
        kind: "paragraph",
        text: "Most teams overcomplicate software early because adding features feels safer than making a clear choice. Here is how I approach builds.",
      },
      { kind: "heading", text: "Sprints with terms in the open" },
      {
        kind: "paragraph",
        text: `${pricingLine} ${offer.terms.paymentSummary} ${offer.terms.summary}`,
      },
      {
        kind: "paragraph",
        text: "I do not promise a traffic or sales number I have not measured. I promise a baseline, a clear plan, and work that is tested before it ships.",
      },
      { kind: "heading", text: "Start with behavior, not decoration" },
      {
        kind: "paragraph",
        text: "Good design starts by watching what people already do, where they get stuck, and what workaround they invented to cope. People pay for the job getting easier, not a long feature list.",
      },
      { kind: "heading", text: "Design is how a product thinks" },
      {
        kind: "paragraph",
        text: "A clean visual layer cannot save a confusing flow. Think of a Valorant comp with five duelists and no smokes: flashy on paper, messy the second the round starts. Simple usually scales better than clever.",
      },
      { kind: "heading", text: "Privacy and accessibility belong in v1" },
      {
        kind: "paragraph",
        text: "Clear contrast, keyboard access, and keeping sensitive details where they belong (like your exact wage in RealCost, which stays on your device) are day-one choices, not a Friday polish pass.",
      },
      { kind: "heading", text: "Ship the smaller slice first" },
      {
        kind: "paragraph",
        text: "Momentum beats planning theater. One working version that real people can click teaches more in a weekend than a month of debating edge cases in a doc.",
      },
    ],
  },
  {
    id: "ideas",
    title: "App ideas",
    readTime: "1 min read",
    blocks: [
      {
        kind: "paragraph",
        text: "Good product ideas usually come from catching small, annoying habits in the wild, not staring at a blank brainstorm doc. These are the concepts I keep coming back to when build hours open up.",
      },
      { kind: "heading", text: "MemoryMuse (Concept)" },
      {
        kind: "paragraph",
        text: "Every group chat loses great links, reels, and photos inside three days of messages. MemoryMuse is a lightweight way for small groups to resurface saved media without scrolling back six months.",
      },
      { kind: "heading", text: "Lightwork (Prototype)" },
      {
        kind: "paragraph",
        text: "An energy-aware daily planner for your phone. It matches tasks to the energy you actually have, instead of shaming you with overdue badges.",
      },
      { kind: "heading", text: "Shared Grocery List (Zero Nagging Edition)" },
      {
        kind: "paragraph",
        text: "A fast shared grocery list that syncs cleanly and does nothing else. No streaks, no badges, no push notifications asking why I have not logged spinach in four days.",
      },
    ],
  },
];

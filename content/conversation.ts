import { founding, foundingOffer, getSprint, offer, pricingLine, processLine, sprintInclusionsLine } from "./offer";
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

export type Choice = { label: string; next?: NodeId; href?: string; event?: string };
export type ConversationNode = {
  id: NodeId;
  messages: Message[];
  choices: Choice[];
  followUps?: Choice[];
};

const projectNode = (id: Project["slug"], title: string, blurb: string): ConversationNode => ({
  id,
  messages: [
    { kind: "text", text: `Okay, this one. ${title}.` },
    { kind: "text", text: blurb },
    { kind: "card", slug: id },
  ],
  choices: [
    { label: "Show me another one", next: "work" },
    { label: "I have a problem like this", next: "contact" },
  ],
});

export const conversation: Record<NodeId, ConversationNode> = {
  start: {
    id: "start",
    messages: [
      {
        kind: "text",
        text: "Yo, welcome in. I am Gon. Quick question before anything else: when was the last time a website actually made booking easy for you?",
      },
      {
        kind: "text",
        text: "Yeah, that pause is the whole job. Marco is the human behind Serrano Signal in Orlando. He watches where people get stuck, then builds the simpler version. My favorite proof started as a dry-erase whiteboard. Want that story, or should we look at what he has shipped?",
      },
    ],
    choices: [
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "Show me the work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
      { label: "Work with Marco", href: "/apply/" },
    ],
    followUps: [{ label: "Okay, what does it cost?", next: "services" }],
  },
  about: {
    id: "about",
    messages: [
      {
        kind: "text",
        text: "Marco Serrano, Orlando based, B.S. in Digital Marketing expected 2027. The short version: he notices the step everyone quietly hates, then asks why it exists at all.",
      },
      {
        kind: "text",
        text: "Most projects start the same way: watching real people get stuck, work around clunky screens, or repeat the same manual step five times a shift. Once you see the real snag, the tool usually gets smaller, not bigger.",
      },
      {
        kind: "text",
        text: "Client work runs through Serrano Signal, his studio for UI/UX, product, and digital marketing. But honestly, the work explains him better than I can. Want to see it?",
      },
    ],
    choices: [
      { label: "Show me the work", next: "work" },
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "More personal context", next: "personal" },
    ],
    followUps: [{ label: "Okay, what does it cost?", next: "services" }],
  },
  personal: {
    id: "personal",
    messages: [
      {
        kind: "text",
        text: "Marco Serrano is based in Orlando, Florida with his girlfriend, his dog Penny, and two cats, Pixel and Spock. Born in the Philippines, family in California, he moved from California to Florida in 2021.",
      },
      {
        kind: "text",
        text: "Favorite food: any Filipino food. Favorite place: home, and seriously Hawai'i because he felt like he belonged there. Music spans across decades and his design taste stays minimalist.",
      },
      {
        kind: "text",
        text: "Off the clock: favorite anime is Hunter x Hunter (yes, that is why I am Gon), plus Jujutsu Kaisen, One Punch Man, and Code Geass. Teams: LA Lakers, 49ers, and Paper Rex. Games: Valorant, Marvel Rivals, and CS:GO.",
      },
      {
        kind: "text",
        text: "By day he is a customer experience advisor at a major EV company in Orlando. His work through Serrano Signal turns clunky flows into calmer tools. Curious about any part of that, or want to see what he has built?",
      },
    ],
    choices: [
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "Show me the work", next: "work" },
    ],
    followUps: [{ label: "Marco's resume", next: "resume" }],
  },
  work: {
    id: "work",
    messages: [
      {
        kind: "text",
        text: "Here is the fun part. Every project started with somebody getting stuck, from a whiteboard nobody trusted to a wage nobody should have to share. Concept demos are concepts, not clients, and coursework is labeled plainly, and Easy Mode (killed concept, kept as portfolio proof only) is not a live product. Which problem looks familiar?",
      },
    ],
    choices: [
      { label: "Virtual Office", next: "virtual-office" },
      { label: "Concept demos (7 local businesses)", next: "spec-demos" },
      { label: "RealCost", next: "realcost" },
      { label: "Digital marketing coursework", next: "coursework" },
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "Locked-In", next: "locked-in" },
      { label: "Easy Mode (killed concept)", next: "easy-mode" },
      { label: "The Shape of AI Anxiety", next: "the-shape-of-ai-anxiety" },
    ],
    followUps: [{ label: "Gon, this portfolio (archive)", next: "gon" }],
  },
  services: {
    id: "services",
    messages: [
      { kind: "text", text: `${pricingLine} Discovery is the recommended starting point.` },
      {
        kind: "text",
        text: "Discovery covers an audit of one flow, a marketing check, a clickable preview of the key fix, and a fix plan. Design covers wireframes, a clickable prototype, and build-ready specs. Launch covers production build, QA, client-owned hosting, domain connection, and source handoff.",
      },
      {
        kind: "text",
        text: `${offer.terms.paymentSummary} ${offer.terms.summary}`,
      },
      {
        kind: "text",
        text: `${offer.terms.carePlanLabel} ${offer.terms.textBackAddonLabel}`,
      },
      {
        kind: "text",
        text: `${offer.terms.previewPlusPlanLabel} ${offer.terms.deliveryGuaranteeLabel} ${offer.terms.leakSnapshotLabel} The current numbers, zero clients included, are on the scorecard at /scorecard/, updated weekly.`,
      },
      { kind: "link", label: "See pricing & written promise", href: "/promise/" },
      { kind: "link", label: "Orlando businesses", href: "/orlando/" },
      { kind: "link", label: "Honest scorecard", href: "/scorecard/" },
      { kind: "link", label: "Concept proof", href: "/proof/" },
      { kind: "link", label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
    choices: [
      { label: "Work with Marco", href: "/apply/" },
      { label: "Send a brief", next: "contact" },
      { label: "Show me the work first", next: "work" },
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
    "Turns any price into hours of your life, then lets you challenge someone else without sharing your wage. Rebuilt Dec 2026 from a simulated 10-user audit, labeled simulated. Share links carry price plus an hours band only. Real traffic and share-loop conversion are not yet measured.",
  ),
  "locked-in": projectNode(
    "locked-in",
    "Locked-In",
    "An offline daily focus app with three views: Today, Proof, and Profile. Built for finishing a block, not sorting a list.",
  ),
  "easy-mode": projectNode(
    "easy-mode",
    "Easy Mode",
    "A killed neighborhood rewards club concept, kept as portfolio proof only: customers earn shared points for off-peak visits, preorders, and direct pickup, verified by sample QR codes, and local businesses pay $0 until extra sales or savings are verified. Customer and business views share one state. All sample data, no clients or revenue claimed, and not a live or selected product.",
  ),
  "spec-demos": projectNode(
    "spec-demos",
    "Concept Demos: Built Before the Pitch",
    "Seven real Orlando-area businesses researched from public websites (verified Dec 17 to 23, 2026), seven working concept demos built speculatively before any pitch: UB Hair Salon & Spa, Maid To Clean Orlando, Lam's Mobile Detailing, AD Cleaning Orlando, Trio Salon and Boutique, FRBJJ Lake Nona, and Leal Marston Salon. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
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
        text: "The official version. Serrano Signal, product tooling, operations, data analysis, CS50P and Google Cybersecurity, and a B.S. in Digital Marketing (expected 2027) plus a Business Certificate (May 2025). Print / Save PDF at the top if you want a clean copy.",
      },
    ],
    choices: [
      { label: "Show me the work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
    ],
  },
  contact: {
    id: "contact",
    messages: [
      { kind: "link", label: "Starting a project? Apply instead", href: "/apply/" },
      {
        kind: "text",
        text: `Tell Marco what is stuck. Your timeline, a link if you have one, and the problem in your own words. Not sure where it fits? Say that, it is a fine starting point. This goes straight to Marco at ${offer.email}, not to me. ${offer.availability.asyncLabel}.`,
      },
      { kind: "form" },
    ],
    choices: [
      { label: "Wait, what does it cost?", next: "services" },
      { label: "Back to projects", next: "work" },
    ],
  },
  thanks: {
    id: "thanks",
    messages: [
      {
        kind: "text",
        text: "Got it, that went straight to Marco. He replies by email first. If talking live is easier, grab 30 minutes on Calendly.",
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
        text: "Yo, welcome back. Good to see you again. Want the whiteboard story, the work, or Marco himself?",
      },
    ],
    choices: [
      { label: "Show me the work", next: "work" },
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "Who is Marco?", next: "personal" },
    ],
    followUps: [{ label: "Okay, what does it cost?", next: "services" }],
  },
  fallback: {
    id: "fallback",
    messages: [
      {
        kind: "text",
        text: "That one is outside what I actually know, and I would rather say so than guess. Try me on the work, the whiteboard story, or Marco himself. Pets, anime, teams, games, all fair game.",
      },
    ],
    choices: [
      { label: "Show me the work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
      { label: "Concept demos", next: "spec-demos" },
    ],
    followUps: [{ label: "Okay, what does it cost?", next: "services" }],
  },
};

export const composerSuggestions: { label: string; next: NodeId }[] = [
  { label: "Whiteboard story", next: "demo-drive-hub" },
  { label: "Shipped work", next: "work" },
  { label: "Who is Marco?", next: "personal" },
  { label: "Concept demos", next: "spec-demos" },
  { label: "Resume", next: "resume" },
  { label: "What does it cost?", next: "services" },
];

export const uiCopy = {
  everything: "Everything",
  menuTitle: "Everything",
  close: "Close",
  composerPlaceholder: "Ask Gon anything. The work, Marco, the whiteboard story...",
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
        text: `Same sprint, same ${founding.timelineLabel} timeline. What you get: ${getSprint("discovery").includes}, plus ${offer.terms.walkthroughLabel}. Discovery also carries the ${offer.terms.upgradeCreditLabel}.`,
      },
      { kind: "heading", text: `Design: ${getSprint("design").priceLabel} (${getSprint("design").timelineLabel})` },
      {
        kind: "paragraph",
        text: "Wireframes through a clickable prototype and build-ready specs for one core flow, priced and timed up front so you can plan around it instead of waiting on a quote.",
      },
      { kind: "heading", text: `Launch: ${getSprint("launch").priceLabel} (${getSprint("launch").timelineLabel})` },
      {
        kind: "paragraph",
        text: getSprint("launch").summary,
      },
      { kind: "heading", text: "Digital marketing, measured" },
      {
        kind: "paragraph",
        text: "Marco is a growth-minded digital marketer as well as a product designer: GA4 and Mixpanel analytics with KPI and SMART goals, A/B testing in Python and SQL, local SEO and citations, campaign planning, and social media strategy. That training is coursework and academic practice, labeled as such, and it shapes how every sprint is measured: record the starting number first, ship the fix, then check what moved. No invented client marketing results.",
      },
      { kind: "heading", text: "Terms, in the open" },
      {
        kind: "paragraph",
        text: `${offer.terms.paymentSummary} ${offer.terms.summary} ${offer.terms.handoffLabel} ${offer.terms.carePlanLabel} ${processLine} Exact dates are confirmed after kickoff.`,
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
        text: "Starting a project? Use the application at /apply/ on this site. Message is for general questions. Specific briefs get faster answers.",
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
        text: "Off the clock, I live in Orlando, Florida with my girlfriend, dog Penny, and cats Pixel and Spock. I watch the LA Lakers, 49ers, and Paper Rex, play Valorant, Marvel Rivals, and CS:GO, listen to music across decades, and rotate through Jujutsu Kaisen, Hunter x Hunter, One Punch Man, and Code Geass. Good systems work better when the person building them is not burned out.",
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

import { founding, foundingOffer, getSprint, offer, pricingLine, processLine } from "./offer";
import type { Project } from "./projects";

export { foundingOffer };

export type NodeId =
  | "start"
  | "about"
  | "personal"
  | "marco-more"
  | "studying"
  | "work"
  | "work-more"
  | "services"
  | "websites"
  | "marketing"
  | "analytics"
  | "discovery"
  | "guarantee"
  | "get-first"
  | "cost"
  | "proof"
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
  | { kind: "link"; label: string; href: string }
  | { kind: "projectList"; slugs: Project["slug"][] };

export type Choice = { label: string; next?: NodeId; href?: string; event?: string };
export type ConversationNode = {
  id: NodeId;
  messages: Message[];
  choices: Choice[];
  followUps?: Choice[];
};

// Plain Gon rules: max 3 text bubbles, 55 words total, hook bubble
// 12 words or less, other bubbles 22 words or less, exactly 3 choices
// that follow from the last answer. No reset back to the start mid-chain.
const text = (value: string): Message => ({ kind: "text", text: value });

const projectNode = (
  id: Project["slug"],
  bubbles: string[],
  choices: Choice[],
): ConversationNode => ({
  id,
  messages: [...bubbles.map(text), { kind: "card", slug: id }],
  choices,
});

const startChoices: Choice[] = [
  { label: "Who is Marco?", next: "personal" },
  { label: "What has Marco built?", next: "work" },
  { label: "How can Marco help my business?", next: "services" },
];

export const conversation: Record<NodeId, ConversationNode> = {
  start: {
    id: "start",
    messages: [
      text("Hey, I'm Gon!"),
      text("I'll help you get to know Marco."),
      text("Websites, marketing, and AI tools for people ready to grow. What sounds good?"),
    ],
    choices: startChoices,
  },
  about: {
    id: "about",
    messages: [
      text("Oh! You want the quick version? Got it."),
      text("Websites, marketing, numbers, customer experience. He fixes the stuck step first."),
      text("Client work runs through Serrano Signal, his Orlando studio. Want proof or prices?"),
    ],
    choices: [
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  },
  personal: {
    id: "personal",
    messages: [
      text("Oh, Marco? Filipino kid in Orlando, Florida!"),
      text("He lives with his girlfriend, Penny the dog, and cats Pixel and Spock."),
      text("Born in the Philippines. Family in California. Moved here in 2021. Penny supervises."),
    ],
    choices: [
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "What is Marco studying?", next: "studying" },
      { label: "What has Marco built?", next: "work" },
    ],
  },
  "marco-more": {
    id: "marco-more",
    messages: [
      text("Hehe, okay. The off-the-clock stuff!"),
      text("Filipino food, home, and Hawai'i are his favorites. Hunter x Hunter is why I am Gon."),
      text("He also likes Lakers, 49ers, Paper Rex, Valorant, and minimalist design."),
    ],
    choices: [
      { label: "What is Marco studying?", next: "studying" },
      { label: "Show me his projects", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  },
  studying: {
    id: "studying",
    messages: [
      text("Wait, his studying? Good question!"),
      text("B.S. Digital Marketing, expected 2027. Business Certificate earned May 2025."),
      text("His classwork is labeled coursework. It is not client work or client results."),
    ],
    choices: [
      { label: "Show me his projects", next: "work" },
      { label: "See his coursework", next: "coursework" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  },
  work: {
    id: "work",
    messages: [
      text("Oh, his builds? Got it. Top 4 first!"),
      text("147 drives, 15 advisors, zero reported double-bookings. Concepts are labeled, not clients."),
      { kind: "projectList", slugs: ["demo-drive-hub", "virtual-office", "spec-demos", "realcost"] },
      text("Do you want to see more projects?"),
    ],
    choices: [
      { label: "More?", next: "work-more" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "What does it cost?", next: "cost" },
    ],
  },
  "work-more": {
    id: "work-more",
    messages: [
      text("More? Okay, here is the rest!"),
      { kind: "projectList", slugs: ["coursework", "locked-in", "easy-mode", "the-shape-of-ai-anxiety", "gon"] },
      text("That is everything. Tap any project, or ask me anything."),
    ],
    choices: [
      { label: "How can Marco help my business?", next: "services" },
      { label: "Show me proof", next: "proof" },
      { label: "What does it cost?", next: "cost" },
    ],
  },
  services: {
    id: "services",
    messages: [
      text("Got it. Let's look at your business first."),
      text("Which part feels stuck: website, marketing, numbers, customer experience, or AI tools?"),
      text("Pick one, and I'll explain it simply. Start small, see a preview, then decide."),
    ],
    choices: [
      { label: "Websites", next: "websites" },
      { label: "Marketing", next: "marketing" },
      { label: "Analytics and numbers", next: "analytics" },
    ],
  },
  websites: {
    id: "websites",
    messages: [
      text("A website! Okay, here's the simple version."),
      text("New build or redesign. Clear prices, easy contact, works on phones first."),
      text("Booking is one example path. Not the whole job, never a promise."),
    ],
    choices: [
      { label: "What do I get first?", next: "get-first" },
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
    ],
  },
  marketing: {
    id: "marketing",
    messages: [
      text("Marketing! Got it. Let's make it checkable."),
      text("Google listing, reviews, search, social, and what AI answers say. Same facts everywhere, 3 fixes in order."),
      text("No ranking or booking promises. Just fixes you can see working."),
    ],
    choices: [
      { label: "What do I get first?", next: "get-first" },
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
    ],
  },
  analytics: {
    id: "analytics",
    messages: [
      text("Numbers? Perfect. Let's see what's really happening."),
      text("Marco counts what people actually do. Where they stop, tap, or leave."),
      text("Then one fix at a time, checked against the starting number."),
    ],
    choices: [
      { label: "What do I get first?", next: "get-first" },
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
    ],
  },
  discovery: {
    id: "discovery",
    messages: [
      text("Discovery? That's where Marco shows the fix!"),
      text("One main step checked, marketing checked, clickable preview, plan in order."),
      text("$400 for the first 3 clients, then $600. Seven to ten days."),
    ],
    choices: [
      { label: "How does the guarantee work?", next: "guarantee" },
      { label: "See full prices", href: "/promise/" },
      { label: "Start a brief", href: "/apply/" },
    ],
  },
  guarantee: {
    id: "guarantee",
    messages: [
      text("The guarantee? Okay, I'll say it plainly."),
      text("Clickable preview within 7 days after we start, or second half waived."),
      text("Never bookings, revenue, rankings, or AI placement. Anyone promising those is guessing."),
    ],
    choices: [
      { label: "What is Discovery?", next: "discovery" },
      { label: "See full prices", href: "/promise/" },
      { label: "Start a brief", href: "/apply/" },
    ],
  },
  "get-first": {
    id: "get-first",
    messages: [
      text("First? You see the fix, not just a report!"),
      text("Marco checks one main path, prices, reviews, and your Google listing."),
      text("In 7 to 10 days, you get a clickable preview and a fix plan in order."),
    ],
    choices: [
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
      { label: "Start a brief", href: "/apply/" },
    ],
  },
  cost: {
    id: "cost",
    messages: [
      text("The cost? Got it. Here it is, plain and clear."),
      text("Founding Client Discovery is $400 for the first 3 clients. Regular price is $600. Half to start, half on delivery."),
      text("Design $1,500. Launch $900. Optional Care $99/month, or $75 per small change."),
    ],
    choices: [
      { label: "What is Discovery?", next: "discovery" },
      { label: "How does the guarantee work?", next: "guarantee" },
      { label: "Start a brief", href: "/apply/" },
    ],
  },
  proof: {
    id: "proof",
    messages: [
      text("Proof? Yes! Real numbers first, concepts labeled."),
      text("Demo Drive Hub: 147 drives, 15 advisors, zero reported double-bookings."),
      text("Seven concept demos show the work. They are not clients or results."),
    ],
    choices: [
      { label: "Demo Drive Hub story", next: "demo-drive-hub" },
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "See proof page", href: "/proof/" },
    ],
  },
  "demo-drive-hub": projectNode(
    "demo-drive-hub",
    [
      "The whiteboard nobody trusted got replaced.",
      "One shared booking app. Booking fell from 3 to 5 minutes to 30 to 60 seconds.",
      "147 drives in about 6 weeks. 15 advisors. Zero reported double-bookings.",
    ],
    [
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "See proof page", href: "/proof/" },
    ],
  ),
  "virtual-office": projectNode(
    "virtual-office",
    [
      "Marco runs his studio from this dashboard.",
      "Clients, projects, and daily work in one private place.",
      "The public demo uses sample data. Code is public on GitHub.",
    ],
    [
      { label: "Show me another project", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "What does it cost?", next: "cost" },
    ],
  ),
  realcost: projectNode(
    "realcost",
    [
      "What does that price cost in hours?",
      "RealCost turns prices into work hours. Your wage stays on your device.",
      "Rebuilt after a simulated 10-person audit, labeled simulated. Real traffic is not measured yet.",
    ],
    [
      { label: "Show me another project", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "What does it cost?", next: "cost" },
    ],
  ),
  "locked-in": projectNode(
    "locked-in",
    [
      "Finish one focus block. That is it.",
      "Three views: Today, Proof, and Profile. Works offline.",
    ],
    [
      { label: "Show me another project", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "What does it cost?", next: "cost" },
    ],
  ),
  "easy-mode": projectNode(
    "easy-mode",
    [
      "Killed concept. Kept as portfolio proof only.",
      "Local rewards for quiet-hour visits and direct pickup. All sample data.",
      "Not a live product. No clients or revenue claimed.",
    ],
    [
      { label: "Show me his projects", next: "work" },
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  ),
  "spec-demos": projectNode(
    "spec-demos",
    [
      "Seven concept demos. Built before any pitch.",
      "Real Orlando-area businesses, researched from public sites. Sample booking, labeled sample.",
      "Not clients. No endorsement. No results claimed.",
    ],
    [
      { label: "See proof page", href: "/proof/" },
      { label: "What does it cost?", next: "cost" },
      { label: "Start a brief", href: "/apply/" },
    ],
  ),
  "the-shape-of-ai-anxiety": projectNode(
    "the-shape-of-ai-anxiety",
    [
      "What breaks when video stops proving truth?",
      "An interactive essay on deepfakes and synthetic media.",
    ],
    [
      { label: "Show me another project", next: "work" },
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  ),
  coursework: projectNode(
    "coursework",
    [
      "Classwork, labeled clearly. Not client results.",
      "Marco studies ads, search, social, and website numbers. B.S. expected 2027.",
    ],
    [
      { label: "Show me his projects", next: "work" },
      { label: "What is Marco studying?", next: "studying" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  ),
  gon: projectNode(
    "gon",
    [
      "That is me. This whole portfolio.",
      "Movable windows, a stage, and answers from site facts only.",
      "Archive piece, not a client product.",
    ],
    [
      { label: "Who is Marco?", next: "personal" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  ),
  resume: {
    id: "resume",
    messages: [
      text("The official version is below."),
      text("Target roles: UI/UX, product, and digital marketing strategist. Serrano Signal is his studio."),
      text("B.S. Digital Marketing expected 2027. Business Certificate, May 2025."),
    ],
    choices: [
      { label: "What has Marco built?", next: "work" },
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  },
  contact: {
    id: "contact",
    messages: [
      text("Okay, tell Marco what feels stuck."),
      text("Your timeline, a link if you have one, and the problem in your words."),
      text("This goes straight to Marco, not me. He replies within one business day."),
      { kind: "form" },
    ],
    choices: [
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
      { label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
  },
  thanks: {
    id: "thanks",
    messages: [
      text("Got it! That went straight to Marco."),
      text("He replies by email first. Want to talk sooner?"),
      { kind: "link", label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
    choices: [
      { label: "What has Marco built?", next: "work" },
      { label: "Show me proof", next: "proof" },
      { label: "See full prices", href: "/promise/" },
    ],
  },
  returning: {
    id: "returning",
    messages: [
      text("Hey, welcome back!"),
      text("I'll help you get to know Marco."),
      text("Websites, marketing, and AI tools for people ready to grow. What sounds good?"),
    ],
    choices: startChoices,
  },
  fallback: {
    id: "fallback",
    messages: [
      text("Hmm, I don't know that one yet."),
      text("I won't guess. Ask me about Marco, his work, or your business, okay?"),
    ],
    choices: startChoices,
  },
};

export const composerSuggestions: { label: string; next: NodeId }[] = [
  { label: "Who is Marco?", next: "personal" },
  { label: "What has Marco built?", next: "work" },
  { label: "How can Marco help my business?", next: "services" },
  { label: "What does it cost?", next: "cost" },
  { label: "Show me proof", next: "proof" },
  { label: "Concept demos (labeled)", next: "spec-demos" },
];

export const uiCopy = {
  everything: "Everything",
  menuTitle: "Everything",
  close: "Close",
  composerPlaceholder: "Ask Gon. Marco, his work, or your business...",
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
      "Where customers get stuck, your timeline, and a link if you have one",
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
  contactIntro: `Tell me what is slowing things down, roughly when you want it fixed, and a link if you have one. Not sure which step fits? Pick "Not sure" and we will sort it out together. This goes straight to Marco at ${offer.email}, not Gon.`,
  backToProjects: "Back to projects",
  caseStudy: "Case study",
  discussCta: "Discuss a similar problem",
  openLive: "Open live project",
  hero: {
    eyebrow: `${offer.brand} · ${offer.locationLabel}`,
    subline: offer.intro,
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
        text: `Same work, same ${founding.timelineLabel}. What you get: ${getSprint("discovery").includes}, plus ${offer.terms.walkthroughLabel}. Discovery also gives the ${offer.terms.upgradeCreditLabel}.`,
      },
      { kind: "heading", text: `Design: ${getSprint("design").priceLabel} (${getSprint("design").timelineLabel})` },
      {
        kind: "paragraph",
        text: "Page sketches, a clickable preview, and clear build notes for one main path. Price and timing are set up front, so no waiting on a quote.",
      },
      { kind: "heading", text: `Launch: ${getSprint("launch").priceLabel} (${getSprint("launch").timelineLabel})` },
      {
        kind: "paragraph",
        text: getSprint("launch").summary,
      },
      { kind: "heading", text: "Digital marketing, measured" },
      {
        kind: "paragraph",
        text: "Marco studies marketing and design together: website numbers, search, ads, and social. That training is coursework, labeled as such. It shapes the work: note the starting number, ship the fix, then check what moved. No invented client results.",
      },
      { kind: "heading", text: "Terms, in the open" },
      {
        kind: "paragraph",
        text: `${offer.terms.paymentSummary} ${offer.terms.summary} ${offer.terms.handoffLabel} ${offer.terms.carePlanLabel} ${processLine} Exact dates are confirmed after we start.`,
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
        text: `Client work now runs through Serrano Signal: Discovery, Design, and Launch, with prices in the open. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients). By 2031 I want to lead a product team that turns messy information into simple tools. Until then I keep shipping the smaller fix.`,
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
      { kind: "heading", text: "Prices and terms in the open" },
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
        text: "A clean visual layer cannot save a confusing booking path. Think of a Valorant comp with five duelists and no smokes: flashy on paper, messy the second the round starts. Simple usually scales better than clever.",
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

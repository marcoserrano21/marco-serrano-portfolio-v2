import { conversation, type NodeId } from "@/content/conversation";
import {
  animeAnswer,
  audienceAnswer,
  availabilityAnswer,
  birthplaceAnswer,
  bookingAnswer,
  dayJobAnswer,
  designTasteAnswer,
  emailAnswer,
  favoritePlaceAnswer,
  foodAnswer,
  foundingAnswer,
  gamesAnswer,
  girlfriendHomeAnswer,
  gonFacts,
  greetingAnswer,
  jokeAnswer,
  paymentAnswer,
  petsAnswer,
  pricingAnswer,
  revisionsAnswer,
  servicesAnswer,
  sprintAnswer,
  teamsAnswer,
  teardownAnswer,
  timelineAnswer,
  whoAreYouAnswer,
  type GonAnswer,
} from "@/content/gonKnowledge";
import { COURSEWORK_DRIVE_URL } from "@/content/resume";
import { answerQuery, detectFacets, expandQuery } from "./gonBrain.mjs";
import { gonCorpus } from "./gonCorpus";

export type { GonAnswer };

type Rule = { id: string; patterns: RegExp[]; build: () => GonAnswer };

function fromNode(id: NodeId, openResumeWindow = false): GonAnswer {
  const node = conversation[id];
  return {
    nodeId: id,
    messages: node.messages,
    choices: node.choices,
    followUps: node.followUps,
    showResume: id === "resume",
    openResumeWindow,
  };
}

// Order matters: specific offer prompts match before the general pricing,
// services, project, and contact rules below them.
const rules: Rule[] = [
  {
    id: "theme",
    patterns: [/\b(dark mode|light mode|switch theme|change theme|theme)\b/i],
    build: () => ({
      triggerTheme: true,
      messages: [{ kind: "text", text: "Switched the theme. Both Light and Dark stay high contrast so the type stays readable." }],
      choices: [
        { label: "See pricing", next: "services" },
        { label: "See shipped work", next: "work" },
      ],
    }),
  },
  {
    id: "founding",
    patterns: [/\bfounding\b/i, /\bfirst (3|three)\b/i, /\bfounding (price|offer|client|spot)/i],
    build: () => foundingAnswer(),
  },
  {
    id: "teardown",
    patterns: [/\b(teardown|sample (discovery|audit|teardown)|example (audit|teardown))\b/i],
    build: () => teardownAnswer(),
  },
  {
    id: "discovery",
    patterns: [/\bdiscovery\b/i],
    build: () => sprintAnswer("discovery"),
  },
  {
    id: "design-sprint",
    patterns: [/\bdesign (sprint|package|price|cost)\b/i, /\b2500\b/, /\$2,500\b/],
    build: () => sprintAnswer("design"),
  },
  {
    id: "launch-sprint",
    patterns: [/\blaunch (sprint|package|price|cost)\b/i, /\b1500\b/, /\$1,500\b/],
    build: () => sprintAnswer("launch"),
  },
  {
    id: "payment",
    patterns: [/\b(payment|pay|deposit|upfront|invoice|installments?|how do i pay)\b/i],
    build: () => paymentAnswer(),
  },
  {
    id: "revisions",
    patterns: [/\b(revisions?|bug[- ]?fix|fixes|support after|warranty)\b/i],
    build: () => revisionsAnswer(),
  },
  {
    id: "availability",
    patterns: [
      /\b(availability|available|when can|office hours|response time|reply|async|call times?)\b/i,
    ],
    build: () => availabilityAnswer(),
  },
  {
    id: "book",
    patterns: [/\b(book|calendly|schedule|30[- ]?min|call with|talk live)\b/i],
    build: () => bookingAnswer(),
  },
  {
    id: "email",
    patterns: [/\b(email|e-mail|mail him|write to)\b/i],
    build: () => emailAnswer(),
  },
  {
    id: "who-for",
    patterns: [
      /\b(who (is|are) (this|it|serrano signal) for|who do you work with|startups?|creators?|small business)/i,
    ],
    build: () => audienceAnswer(),
  },
  {
    id: "timeline",
    patterns: [/\b(timeline|how long|turnaround|how fast|when.*(done|ready|ship))\b/i],
    build: () => timelineAnswer(),
  },
  {
    id: "pricing",
    patterns: [/\b(price|pricing|cost|rate|budget|quote|how much|charge|750|500)\b/i],
    build: () => pricingAnswer(),
  },
  {
    id: "services",
    patterns: [/\b(serrano signal|services?|freelance|hire|offer|sprints?|website|redesign|mvp)\b/i],
    build: () => servicesAnswer(),
  },
  {
    id: "virtual-office",
    patterns: [/\bvirtual office\b/i, /\bops dashboard\b/i, /\bdashboard\b/i],
    build: () => ({
      nodeId: "virtual-office",
      messages: [
        {
          kind: "text",
          text: "Virtual Office is the private Serrano Signal operations dashboard for clients, projects, and daily work. The public demo runs on sample data and the code is public on GitHub.",
        },
        { kind: "card", slug: "virtual-office" },
      ],
      choices: [
        { label: "See another project", next: "work" },
        { label: "See pricing", next: "services" },
      ],
    }),
  },
  {
    id: "spec-demos",
    patterns: [
      /\b(spec[- ]?demos?|concept demos?|ub hair|maid to clean|lam'?s|mobile detailing|salon demo|cleaning demo)\b/i,
    ],
    build: () => ({
      nodeId: "spec-demos",
      messages: [
        {
          kind: "text",
          text: "Three real Orlando-area businesses researched from public websites (verified Dec 17 to 18, 2026), three working concept demos built speculatively before any pitch: UB Hair Salon & Spa, Maid To Clean Orlando, and Lam's Mobile Detailing. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
        },
        { kind: "card", slug: "spec-demos" },
      ],
      choices: [
        { label: "See pricing", next: "services" },
        { label: "Send a brief", next: "contact" },
        { label: "Ask about Marco", next: "personal" },
      ],
    }),
  },
  {
    id: "demo",
    patterns: [/\bdemo drive\b/i, /\bwhiteboard\b/i, /\bdouble[- ]?book/i, /\b57\b/],
    build: () => ({
      nodeId: "demo-drive-hub",
      messages: [
        {
          kind: "text",
          text: "Demo Drive Hub replaced a floor whiteboard with one shared booking screen, piloted at one Orlando location and presented to two more. Booking fell from 3 to 5 minutes to 30 to 60 seconds, about a 50% cut in admin time: 147 drives in about 6 weeks, 15 advisors onboarded in 2 weeks, zero reported double-bookings. Drives actually averaged 57 minutes vs the assumed 30.",
        },
        { kind: "card", slug: "demo-drive-hub" },
      ],
      choices: [
        { label: "See another project", next: "work" },
        { label: "Need a similar tool?", next: "contact" },
      ],
    }),
  },
  {
    id: "realcost",
    patterns: [/\brealcost\b/i, /\bhourly (pay|wage)\b/i, /\bprice tag\b/i, /\bshare link\b/i],
    build: () => ({
      nodeId: "realcost",
      messages: [
        {
          kind: "text",
          text: "RealCost turns a price into hours of your own work. Your exact wage stays on your device. Share links carry the price plus an approximate hours band, limited allowlisted usage events go to first-party analytics, and there is no account.",
        },
        { kind: "card", slug: "realcost" },
      ],
      choices: [
        { label: "See another project", next: "work" },
        { label: "Send a brief", next: "contact" },
      ],
    }),
  },
  {
    id: "locked",
    patterns: [/\blocked[- ]?in\b/i, /\boffline\b/i, /\bfocus app\b/i],
    build: () => ({
      nodeId: "locked-in",
      messages: [
        {
          kind: "text",
          text: "Locked-In is a daily focus app with three tabs: Today, Proof, and Profile. It works offline and does not ask for an account.",
        },
        { kind: "card", slug: "locked-in" },
      ],
      choices: [
        { label: "See another project", next: "work" },
        { label: "Send a brief", next: "contact" },
      ],
    }),
  },
  {
    id: "essay",
    patterns: [/\bai anxiety\b/i, /\bdeepfake/i, /\bessay\b/i],
    build: () => ({
      nodeId: "the-shape-of-ai-anxiety",
      messages: [
        {
          kind: "text",
          text: "The Shape of AI Anxiety is an interactive essay about deepfakes, AI writing, and fake clips. It explains what changes when seeing something stops counting as proof.",
        },
        { kind: "card", slug: "the-shape-of-ai-anxiety" },
      ],
      choices: [
        { label: "See another project", next: "work" },
        { label: "Send a brief", next: "contact" },
      ],
    }),
  },
  {
    id: "coursework",
    patterns: [
      /\b(coursework|a\/b|seo|degree|school|imk444|mar239|affiliate|personas?)\b/i,
    ],
    build: () => ({
      nodeId: "coursework",
      messages: [
        {
          kind: "text",
          text: `${gonFacts.name} is a growth-minded digital marketer earning a B.S. in Digital Marketing, expected 2027, after a Business Certificate in May 2025. Coursework includes GA4 and Mixpanel analytics with KPI and SMART goals, A/B testing in Python and SQL, local SEO citations strategy, campaign development, social media strategy, an affiliate marketing business plan, and a psychological audit of five AI SaaS landing pages. Coursework is academic practice, not client results.`,
        },
        { kind: "card", slug: "coursework" },
        { kind: "link", label: "Open coursework folder", href: COURSEWORK_DRIVE_URL },
      ],
      choices: [
        { label: "View resume", next: "resume" },
        { label: "See other projects", next: "work" },
      ],
    }),
  },
  {
    id: "process",
    patterns: [/\b(process|how (do you|does he|does marco) work|approach|next steps?|get started|start a project)\b/i],
    build: () => servicesAnswer(),
  },
  {
    id: "resume",
    patterns: [/\b(resume|cv|experience|career|jobs?|certifications?|cs50p|cybersecurity)\b/i],
    build: () => fromNode("resume", true),
  },
  {
    id: "metrics",
    patterns: [/\b(metrics|results|impact|147)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "Demo Drive Hub logged 147 drives in about 6 weeks at its pilot location, cut booking from 3 to 5 minutes to 30 to 60 seconds, and hit zero reported double-bookings with 15 advisors onboarded in 2 weeks. Earlier roles cut lab reporting about 20%, sped document retrieval about 30%, and helped lift repeat retail clients about 25%.",
        },
        { kind: "card", slug: "demo-drive-hub" },
      ],
      choices: [
        { label: "View resume", next: "resume" },
        { label: "See all projects", next: "work" },
      ],
    }),
  },
  {
    id: "food",
    patterns: [/\b(favorite food|favourite food|food|eat|dish|meal|cuisine|snack)\b/i],
    build: () => foodAnswer(),
  },
  {
    id: "birthplace",
    patterns: [/\b(birthplace|where (was|were) (he|marco) born|born in|born|hometown|grow up|originally from|where (is|are) (he|marco) from)\b/i],
    build: () => birthplaceAnswer(),
  },
  {
    id: "favorite-place",
    patterns: [/\b(favorite place|favourite place|best place|favorite city)\b/i],
    build: () => favoritePlaceAnswer(),
  },
  {
    id: "pets",
    patterns: [/\b(pets?|dogs?|cats?|penny|pixel|spock|animals?)\b/i],
    build: () => petsAnswer(),
  },
  {
    id: "anime",
    patterns: [/\b(anime|jujutsu|hunter|one punch|code geass|shows?)\b/i],
    build: () => animeAnswer(),
  },
  {
    id: "teams",
    patterns: [/\b(teams?|sports?|lakers|49ers|niners|paper rex|esports?)\b/i],
    build: () => teamsAnswer(),
  },
  {
    id: "games",
    patterns: [/\b(games?|gaming|valorant|marvel rivals|cs:?go|video games?)\b/i],
    build: () => gamesAnswer(),
  },
  {
    id: "girlfriend-home",
    patterns: [/\b(girlfriend|partner|lee vista|live with|who does (he|marco) live)\b/i],
    build: () => girlfriendHomeAnswer(),
  },
  {
    id: "day-job",
    patterns: [/\b(tesla|advisor|day job|full[- ]?time job)\b/i],
    build: () => dayJobAnswer(),
  },
  {
    id: "design-taste",
    patterns: [/\b(minimalist|design taste|aesthetic|hobbies|free time|fun)\b/i],
    build: () => designTasteAnswer(),
  },
  {
    id: "joke",
    patterns: [/\b(joke|funny|make me laugh|humor)\b/i],
    build: () => jokeAnswer(),
  },
  {
    id: "who-are-you",
    patterns: [/\b(who are you|what are you|are you (real|ai|a bot)|about gon)\b/i],
    build: () => whoAreYouAnswer(),
  },
  {
    id: "location",
    patterns: [/\b(orlando|florida|remote|where (do|does)|based|relocat)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "Marco lives in Lee Vista, Orlando with his girlfriend, dog Penny, and cats Pixel and Spock. Serrano Signal works in Orlando and remote, so local clients can meet where it helps and everyone else works async. He moved from California to Florida in 2021.",
        },
      ],
      choices: [
        { label: "See pricing", next: "services" },
        { label: "Ask about Marco", next: "personal" },
        { label: "View resume", next: "resume" },
      ],
    }),
  },
  {
    id: "contact",
    patterns: [/\b(contact|message|brief|reach|get in touch)\b/i],
    build: () => fromNode("contact"),
  },
  {
    id: "personal",
    patterns: [/\b(filipino|california|personal|life|get to know)\b/i],
    build: () => fromNode("personal"),
  },
  {
    id: "music",
    patterns: [/\b(music|spotify|playlist|song)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "Marco listens to music across decades. There is a five-track rotation in the top bar: The Marías, Malcolm Todd and Omar Apollo, A$AP Rocky, keshi, and Travis Scott. Open the track title up top to listen while you look around.",
        },
      ],
      choices: [
        { label: "See shipped work", next: "work" },
        { label: "Ask about Marco", next: "personal" },
      ],
    }),
  },
  {
    id: "projects",
    patterns: [/\b(projects?|portfolio|case stud|work|built|shipped)\b/i],
    build: () => fromNode("work"),
  },
  {
    id: "about",
    patterns: [/\b(who is|about|marco|story|what does he do|background)\b/i],
    build: () => fromNode("about"),
  },
  {
    id: "hi",
    patterns: [/^\s*(hi|hey|hello|yo|what'?s up|sup|how are you|good (morning|afternoon|evening))\b/i],
    build: () => greetingAnswer(),
  },
];

const PERSONAL_TOPICS = new Set([
  "pets",
  "home",
  "origin",
  "anime",
  "teams",
  "games",
  "food",
  "day-job",
  "hobbies",
  "joke",
  "greeting",
  "personal",
]);

// Retrieval answer composed from corpus chunks, with action chips from
// the chunks themselves (case study, live link, brief, Calendly, email).
function retrievalAnswer(text: string, contextTopic?: string): GonAnswer {
  const result = answerQuery(text, gonCorpus, { topic: contextTopic });
  if (result.unknown) {
    return {
      messages: [{ kind: "text", text: result.text }],
      choices: [
        { label: "See pricing", next: "services" },
        { label: "Ask about Marco", next: "personal" },
        { label: "Projects", next: "work" },
        { label: "Send a brief", next: "contact" },
      ],
      topic: result.topic,
      groundedFacts: result.text,
    };
  }
  const messages: GonAnswer["messages"] = [{ kind: "text", text: result.text }];
  const cardSlug = result.chunks.find((chunk) => chunk.slug)?.slug;
  if (cardSlug) messages.push({ kind: "card", slug: cardSlug as never });
  const link = result.chunks.find((chunk) => chunk.href && chunk.hrefLabel);
  if (link && !cardSlug) {
    messages.push({ kind: "link", label: link.hrefLabel!, href: link.href! });
  }
  const isPersonal = Boolean(result.topic && PERSONAL_TOPICS.has(result.topic));
  return {
    messages,
    choices: isPersonal
      ? [
          { label: "Ask about Marco", next: "personal" },
          { label: "See concept demos", next: "spec-demos" },
          { label: "See pricing", next: "services" },
          { label: "Send a brief", next: "contact" },
        ]
      : [
          { label: "Send a brief", next: "contact" },
          { label: "See pricing", next: "services" },
          { label: "See shipped work", next: "work" },
        ],
    topic: result.topic,
    groundedFacts: result.chunks.map((chunk) => chunk.text).join("\n"),
  };
}

export function matchGonQuery(raw: string, contextTopic?: string): GonAnswer {
  const text = raw.trim();
  if (!text) return fromNode("start");
  // Multi-intent, typo, and follow-up questions go to the retrieval
  // brain so every part gets answered. Single clear intents keep the
  // scripted answers. Anything unmatched retrieves before falling back.
  const facets = detectFacets(text);
  const { corrections } = expandQuery(text);
  const followUp =
    Boolean(contextTopic) &&
    (/\b(that|it|this|those|them|same|instead)\b/i.test(text) ||
      /what about|how about|and the|and his|and for|what else/i.test(text));
  if (facets.length >= 2 || corrections.length > 0 || followUp) {
    return retrievalAnswer(text, contextTopic);
  }
  for (const rule of rules) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      const answer = rule.build();
      return {
        ...answer,
        topic: answer.topic ?? answer.nodeId ?? rule.id,
        groundedFacts:
          answer.groundedFacts ??
          answer.messages
            .filter((m): m is Extract<typeof m, { kind: "text" }> => m.kind === "text")
            .map((m) => m.text)
            .join("\n"),
      };
    }
  }
  return retrievalAnswer(text, contextTopic);
}

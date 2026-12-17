import { conversation, type NodeId } from "@/content/conversation";
import {
  audienceAnswer,
  availabilityAnswer,
  bookingAnswer,
  emailAnswer,
  foundingAnswer,
  gonFacts,
  paymentAnswer,
  pricingAnswer,
  revisionsAnswer,
  servicesAnswer,
  sprintAnswer,
  teardownAnswer,
  timelineAnswer,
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
      /\b(coursework|full sail|a\/b|seo|degree|school|imk444|mar239|affiliate|personas?)\b/i,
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
    id: "location",
    patterns: [/\b(orlando|florida|remote|where (do|does)|based|relocat)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "Marco is in Orlando, Florida. Serrano Signal works in Orlando and remote, so local clients can meet in person where it helps and everyone else works async. He moved from California in 2021.",
        },
      ],
      choices: [
        { label: "See pricing", next: "services" },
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
    patterns: [/\b(lakers|49ers|valorant|anime|hunter|dog|cat|filipino|hobbies)\b/i],
    build: () => fromNode("personal"),
  },
  {
    id: "music",
    patterns: [/\b(music|spotify|playlist|song)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "There is a five-track rotation in the top bar: The Marías, Malcolm Todd and Omar Apollo, A$AP Rocky, keshi, and Travis Scott. Open the track title up top to listen while you look around.",
        },
      ],
      choices: [
        { label: "See shipped work", next: "work" },
        { label: "More personal context", next: "personal" },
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
    patterns: [/^\s*(hi|hey|hello|yo)\b/i],
    build: () => ({
      messages: [
        {
          kind: "text",
          text: "Hey. I can walk you through Serrano Signal pricing, the shipped work, the resume, or the digital marketing coursework. What do you want first?",
        },
      ],
      choices: [
        { label: "See pricing", next: "services" },
        { label: "See shipped work", next: "work" },
        { label: "Send a brief", next: "contact" },
      ],
    }),
  },
];

// Retrieval answer composed from corpus chunks, with action chips from
// the chunks themselves (case study, live link, brief, Calendly, email).
function retrievalAnswer(text: string, contextTopic?: string): GonAnswer {
  const result = answerQuery(text, gonCorpus, { topic: contextTopic });
  if (result.unknown) {
    return {
      messages: [{ kind: "text", text: result.text }],
      choices: [
        { label: "See pricing", next: "services" },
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
  return {
    messages,
    choices: [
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
  const followUp = Boolean(contextTopic) && text.split(/\s+/).length <= 6;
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

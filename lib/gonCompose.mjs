// Gon dynamic answer composer. Zero cost, zero network, zero dependencies.
// Replaces the old regex-first rule table so typed questions always go
// through intent/entity extraction -> BM25 retrieval (gonBrain.mjs) ->
// deterministic varied composition -> conversational follow-up chips.
// Same question always produces the same text; different paraphrases get
// natural variation in openers, connectors, and closers.
// Plain .mjs so node:test can import it directly; types live in gonCompose.d.ts.

import { answerQuery, detectFacets, expandQuery, tokenize } from "./gonBrain.mjs";

// Gon never names Marco's employers, whatever chunk retrieval pulls.
// Generalized context stays (EV company, advisors); names do not.
export function scrubEmployerNames(text) {
  return String(text ?? "")
    .replace(/\bTesla Advisor\b/g, "customer experience advisor at a major EV company")
    .replace(/\bTesla\b/g, "a major EV company")
    .replace(/\bFedEx( Office)?\b/g, "a national shipping and print retailer")
    .replace(/\bIntertek( PSI)?\b/g, "a testing and inspection firm")
    .replace(/\bKPMG\b/g, "a major accounting firm")
    .replace(/\bInnovations Design Group\b/g, "a design firm");
}
function scrubAnswer(answer) {
  return {
    ...answer,
    messages: answer.messages.map((m) =>
      m.kind === "text" ? { ...m, text: scrubEmployerNames(m.text) } : m,
    ),
    choices: (answer.choices ?? []).map((c) =>
      typeof c === "string" ? scrubEmployerNames(c) : { ...c, label: scrubEmployerNames(c.label ?? "") },
    ),
    groundedFacts: scrubEmployerNames(answer.groundedFacts ?? ""),
  };
}

const PERSONAL_TOPICS = new Set([
  "pets",
  "home",
  "girlfriend",
  "origin",
  "anime",
  "teams",
  "games",
  "food",
  "day-job",
  "hobbies",
  "music",
  "joke",
  "greeting",
  "personal",
]);

const ACTION_THEME_RE =
  /\b(dark mode|light mode|switch theme|change theme|toggle theme|go dark|go light|theme)\b/i;
const ACTION_RESUME_RE =
  /\b(resume|cv|printable pdf|work history|certifications?|cs50p|cybersecurity)\b/i;
const ACTION_CONTACT_FORM_RE =
  /\b(send a brief|start a brief|contact form|message marco|message him|reach out|get in touch|hire marco)\b/i;
const ACTION_BOOK_RE = /\b(book|calendly|schedule a call|30[- ]?min|call with|talk live|appointment)\b/i;
const ACTION_EMAIL_RE = /\b(email|e-mail|mail him|write to|inbox)\b/i;
const ACTION_TEARDOWN_RE = /\b(teardown|sample (discovery|audit|teardown)|example (audit|teardown))\b/i;
const ACTION_COURSEWORK_RE =
  /\b(coursework|ga4|mixpanel|local seo|imk444|mar239|affiliate|personas?|academic|school)\b/i;

// Entity hints boost matching corpus chunks during BM25 retrieval without
// bypassing retrieval with hardcoded replies.
const ENTITY_HINTS = [
  { re: /\bfounding\b|\bfirst (3|three)\b|\bfounding client/i, ids: ["offer-founding"], topics: ["services"] },
  { re: /\bteardown\b|\bsample (discovery|audit|teardown)\b|\bexample (audit|teardown)\b/i, ids: ["offer-teardown"], topics: ["services"] },
  { re: /\bdiscovery\b/i, ids: ["sprint-discovery", "offer-founding"], topics: ["sprint-discovery", "services"] },
  { re: /\bdesign (sprint|package|price|cost)\b|\b1,?500\b/i, ids: ["sprint-design"], topics: ["sprint-design"] },
  { re: /\blaunch (sprint|package|price|cost)\b|\b900\b/i, ids: ["sprint-launch"], topics: ["sprint-launch"] },
  { re: /\b(price|pricing|cost|rate|budget|quote|how much|charge|600|400)\b|what(?:'s| is) included|what do i get|inclusions?/i, ids: ["offer-pricing"], topics: ["services"] },
  { re: /\b(payment|pay|deposit|upfront|invoice|stripe|installment|credit|50\/50)\b/i, ids: ["offer-payment"], topics: ["services"] },
  { re: /\b(revisions?|bug[- ]?fix|warranty|support after)\b/i, ids: ["offer-revisions"], topics: ["services"] },
  { re: /\b(available|availability|office hours|response time|async|call times?)\b/i, ids: ["offer-availability"], topics: ["services"] },
  { re: /\b(timeline|how long|turnaround|duration|how fast)\b/i, ids: ["offer-timeline"], topics: ["services"] },
  { re: /\b(process|approach|how (do you|does he|does marco) work|next steps?|get started|start a project)\b/i, ids: ["offer-process"], topics: ["services"] },
  { re: /\b(who (is|are) (this|it|serrano signal) for|startups?|creators?|small business)\b/i, ids: ["offer-audience"], topics: ["business"] },
  { re: /\b(book|calendly|schedule|30[- ]?min|call with|talk live)\b/i, ids: ["offer-contact"], topics: ["contact"] },
  { re: /\b(email|e-mail|mail him|write to)\b/i, ids: ["offer-contact"], topics: ["contact"] },
  { re: /\b(serrano signal|services?|freelance|studio|redesign|mvp|(my|local|orlando|small)\s+business|help my business|what (do you|does serrano signal|would serrano signal) do)\b/i, ids: ["offer-overview"], topics: ["business"] },
  { re: /\bvirtual office\b|\bops dashboard\b/i, ids: ["virtual-office-overview"], topics: ["virtual-office"] },
  { re: /\b(spec[- ]?demos?|concept demos?|ub hair|maid to clean|lam'?s|mobile detailing|salon demo|cleaning demo)\b/i, ids: ["spec-demos-overview"], topics: ["spec-demos"] },
  { re: /\bdemo drive\b|\bwhiteboard\b|\bdouble[- ]?book|\b147\b|\b57\b/i, ids: ["demo-drive-hub-overview", "demo-drive-hub-changed"], topics: ["demo-drive-hub"] },
  { re: /\brealcost\b|\bhourly (pay|wage)\b|\bprice tag\b|\bshare link\b/i, ids: ["realcost-overview"], topics: ["realcost"] },
  { re: /\blocked[- ]?in\b|\boffline\b|\bfocus app\b/i, ids: ["locked-in-overview"], topics: ["locked-in"] },
  { re: /\bai anxiety\b|\bdeepfake|\bessay\b/i, ids: ["the-shape-of-ai-anxiety-overview"], topics: ["the-shape-of-ai-anxiety"] },
  { re: /\b(coursework|ga4|mixpanel|local seo|imk444|mar239|affiliate|personas?|marketing|analytics)\b/i, ids: ["coursework-overview"], topics: ["coursework"] },
  { re: /\b(who is marco|who'?s marco|whos marco|tell me about marco|about marco|who is he|marco serrano)\b/i, ids: ["personal-who-is-marco"], topics: ["personal"] },
  { re: /\b(girlfriend|partner|dating|relationship)\b/i, ids: ["personal-girlfriend"], topics: ["girlfriend"] },
  { re: /\b(show( me)?|see|view|check out|look at)\s+(his|the|marco'?s)?\s*(best|top|shipped|selected)?\s*(work|projects?|portfolio|builds?)\b|\b(his|marco'?s)\s+(best\s+|top\s+|shipped\s+)?(work|projects?|builds?)\b|\b(best|top)\s+(work|projects?|builds?)\b|\bwhat (has|did) (he|marco) (build|built|ship|shipped|make|made)\b/i, ids: ["work-overview"], topics: ["work"] },
  { re: /\b(projects?|portfolio|case stud|built|shipped)\b/i, ids: ["work-overview"], topics: ["work"] },
  { re: /\b(resume|cv|certifications?|cs50p|cybersecurity)\b/i, ids: ["resume-summary", "resume-certs"], topics: ["resume"] },
  { re: /\b(pets?|animals?)\b|(\bdog\b.*\bcats?\b|\bcats?\b.*\bdog\b)/i, ids: ["personal-pets"], topics: ["pets"] },
  { re: /\b(cats?|pixel|spock)\b/i, ids: ["personal-cats"], topics: ["pets"] },
  { re: /\b(dog|penny)\b/i, ids: ["personal-dog"], topics: ["pets"] },
  { re: /\b(food|eat|dish|meal|cuisine|snack)\b/i, ids: ["personal-food"], topics: ["food"] },
  { re: /\b(born|birthplace|hometown|grow up|originally from|philippines)\b/i, ids: ["personal-origin"], topics: ["origin"] },
  { re: /\b(favorite place|favourite place|hawai'?i|belonged|travel)\b/i, ids: ["personal-place"], topics: ["origin"] },
  { re: /\b(anime|hunter|hxh|jujutsu|jjk|one punch|opm|code geass|why gon)\b/i, ids: ["personal-anime"], topics: ["anime"] },
  { re: /\b(teams?|sports?|lakers|49ers|niners|paper rex|prx|esports?)\b/i, ids: ["personal-teams"], topics: ["teams"] },
  { re: /\b(games?|gaming|valorant|marvel rivals|cs:?go)\b/i, ids: ["personal-games"], topics: ["games"] },
  { re: /\b(tesla|advisor|day job|full[- ]?time job)\b/i, ids: ["personal-dayjob"], topics: ["day-job"] },
  { re: /\b(lee vista|live with|where does (he|marco) live|where is (he|marco) (based|located))\b/i, ids: ["location-remote"], topics: ["home"] },
  { re: /\b(music|spotify|playlist|songs?|tracks?|marias|keshi)\b/i, ids: ["personal-music"], topics: ["music"] },
  { re: /\b(minimalist|design taste|aesthetic|hobbies|free time)\b/i, ids: ["personal-taste"], topics: ["hobbies"] },
  { re: /\b(joke|funny|make me laugh|humor)\b/i, ids: ["personal-joke"], topics: ["joke"] },
  { re: /\b(who are you|what are you|are you (real|ai|a bot)|about gon|named gon)\b/i, ids: ["personal-who-is-gon"], topics: ["greeting"] },
  { re: /^\s*(hi|hey|hello|yo|what'?s up|sup|how are you|good (morning|afternoon|evening))\b/i, ids: ["personal-greeting"], topics: ["greeting"] },
];

// Deterministic FNV-1a 32-bit hash so identical questions always compose the
// same phrasing while different paraphrases vary naturally.
function hashText(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function pick(list, seed, salt = 0) {
  if (!list.length) return "";
  return list[((seed + Math.imul(salt, 2654435761)) >>> 0) % list.length];
}

const OPENERS = {
  services: [
    "Short version:",
    "Here is how it works:",
    "Straight from the offer sheet:",
    "Good question.",
  ],
  work: [
    "Here is what I have on that:",
    "Pulled this straight from the portfolio:",
    "Quick rundown:",
    "Here is the real picture:",
  ],
  personal: [
    "On the personal side:",
    "Fun one.",
    "Outside the screen:",
    "Here is the real scoop:",
  ],
  resume: [
    "From Marco's resume:",
    "Here is the background:",
    "Pulled from his experience:",
  ],
  contact: [
    "Best way to reach him:",
    "Easy.",
    "Here is how to connect:",
  ],
  default: [
    "Here is what I know:",
    "Good question.",
    "Straight from Marco's site:",
  ],
};

const MULTI_OPENERS = [
  "Covering both parts here:",
  "Good double question.",
  "Let me hit each part:",
];

const CONNECTORS = [
  "Also worth knowing:",
  "Quick extra detail:",
  "And on the other part:",
];

const CLOSERS = {
  services: [
    "Want to peek at the sample teardown or start a brief?",
    "If you want to talk through your flow, grab a call or drop a brief.",
    "Pick a chip below if you want the full breakdown.",
  ],
  work: [
    "Want to check another project or see how sprints work?",
    "Ask about any part of the build if you want more detail.",
  ],
  personal: [
    "Ask about anything else on the personal side, or pivot back to work.",
    "Plenty more where that came from, or we can jump to projects.",
  ],
  resume: [
    "I popped the resume open too so you can scan or print it.",
    "Want to check shipped work next?",
  ],
  contact: [
    "Specific briefs get the fastest reply.",
    "No pressure either way, email and Calendly both go straight to Marco.",
  ],
  default: [
    "Pick a topic below if you want to dig deeper.",
  ],
};

const REPEAT_OPENERS = [
  "Quick recap:",
  "Still on that one:",
  "One more look at that:",
  "Same facts, fresh angle:",
];

const UNKNOWN_LINES = [
  "I do not have that one in Marco's portfolio facts, so I am not going to guess.",
  "That one is outside what I know from this site, and I would rather be honest than make it up.",
  "Blank on that one! I only answer from real facts on Marco's portfolio.",
  "I skipped that because it is not in Marco's real portfolio notes.",
];

const THEME_LINES = [
  "Switched the theme. Both Light and Dark keep strong contrast so everything stays easy to read.",
  "Flipped the theme for you. Both modes stay sharp and readable.",
  "Theme updated. Feel free to switch back anytime.",
];

function stripEmDash(text) {
  return (text ?? "").replace(/\u2014/g, ", ");
}

function buildChoices(topic, isUnknown, isAction) {
  if (isUnknown) {
    return [
      { label: "Okay, what does it cost?", next: "services" },
      { label: "See shipped work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
      { label: "Send a brief", next: "contact" },
    ];
  }
  if (isAction === "theme") {
    return [
      { label: "See shipped work", next: "work" },
      { label: "Okay, what does it cost?", next: "services" },
      { label: "Who is Marco?", next: "personal" },
    ];
  }
  if (topic === "personal") {
    return [
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "Concept demos", next: "spec-demos" },
      { label: "See shipped work", next: "work" },
      { label: "Marco's resume", next: "resume" },
    ];
  }
  if (topic === "girlfriend") {
    return [
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "Concept demos", next: "spec-demos" },
      { label: "See shipped work", next: "work" },
    ];
  }
  if (topic === "work") {
    // Full shipped-work / project directory, matching the scripted work
    // node, so typed "best work" asks land on the same project list as
    // chip taps on mobile and desktop. Easy Mode stays labeled as the
    // killed concept it is, kept as portfolio proof only.
    return [
      { label: "Virtual Office", next: "virtual-office" },
      { label: "Concept demos (7 local businesses)", next: "spec-demos" },
      { label: "RealCost", next: "realcost" },
      { label: "Digital marketing coursework", next: "coursework" },
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "Locked-In", next: "locked-in" },
      { label: "Easy Mode (killed concept)", next: "easy-mode" },
      { label: "The Shape of AI Anxiety", next: "the-shape-of-ai-anxiety" },
    ];
  }
  if (topic === "pets" || topic === "home" || topic === "origin") {
    return [
      { label: "Who is Marco?", next: "personal" },
      { label: "Concept demos", next: "spec-demos" },
      { label: "See shipped work", next: "work" },
      { label: "Send a brief", next: "contact" },
    ];
  }
  if (topic === "anime" || topic === "teams" || topic === "games" || topic === "food" || topic === "music" || topic === "hobbies" || topic === "joke" || topic === "greeting") {
    return [
      { label: "Who is Marco?", next: "personal" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "Okay, what does it cost?", next: "services" },
    ];
  }
  if (topic === "day-job") {
    return [
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "Okay, what does it cost?", next: "services" },
    ];
  }
  if (topic === "resume") {
    return [
      { label: "See shipped work", next: "work" },
      { label: "Okay, what does it cost?", next: "services" },
      { label: "Send a brief", next: "contact" },
    ];
  }
  if (topic === "contact") {
    return [
      { label: "Wait, what does it cost?", next: "services" },
      { label: "Back to projects", next: "work" },
      { label: "Who is Marco?", next: "personal" },
    ];
  }
  if (topic === "coursework") {
    return [
      { label: "View resume", next: "resume" },
      { label: "See shipped work", next: "work" },
      { label: "Okay, what does it cost?", next: "services" },
    ];
  }
  if (topic === "business") {
    return [
      { label: "Okay, what does it cost?", next: "services" },
      { label: "Send a brief", next: "contact" },
      { label: "Concept demos", next: "spec-demos" },
    ];
  }
  if (topic === "services" || (topic && topic.startsWith("sprint-"))) {
    return [
      { label: "Send a brief", next: "contact" },
      { label: "See shipped work", next: "work" },
      { label: "Concept demos", next: "spec-demos" },
    ];
  }
  if (topic === "spec-demos" || topic === "demo-drive-hub" || topic === "virtual-office" || topic === "realcost" || topic === "locked-in" || topic === "the-shape-of-ai-anxiety" || topic === "gon") {
    return [
      { label: "See another project", next: "work" },
      { label: "Okay, what does it cost?", next: "services" },
      { label: "Send a brief", next: "contact" },
    ];
  }
  return [
    { label: "Okay, what does it cost?", next: "services" },
    { label: "See shipped work", next: "work" },
    { label: "Who is Marco?", next: "personal" },
    { label: "Send a brief", next: "contact" },
  ];
}

function categoryForTopic(topic) {
  if (!topic) return "default";
  if (topic === "services" || topic === "business" || topic.startsWith("sprint-")) return "services";
  if (topic === "contact") return "contact";
  if (topic === "resume") return "resume";
  if (PERSONAL_TOPICS.has(topic)) return "personal";
  return "work";
}

function dedupeSentences(chunks) {
  const seen = new Set();
  const out = [];
  for (const chunk of chunks) {
    for (const rawSentence of chunk.text.trim().split(/(?<=[.!?])\s+/)) {
      const sentence = stripEmDash(rawSentence.trim());
      if (!sentence) continue;
      const key = sentence.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (key && !seen.has(key)) {
        seen.add(key);
        out.push(sentence);
      }
    }
  }
  return out;
}

/** Extract intents, entities, and follow-up signals from raw typed input. */
export function extractQuerySignals(raw, contextTopic) {
  const text = (raw ?? "").trim();
  const facets = detectFacets(text);
  const { corrections } = expandQuery(text);
  const tokens = tokenize(text);

  const boostIds = new Set();
  const boostTopics = new Set();
  for (const hint of ENTITY_HINTS) {
    if (hint.re.test(text)) {
      for (const id of hint.ids) boostIds.add(id);
      for (const topic of hint.topics) boostTopics.add(topic);
    }
  }
  // Also apply entity hints to typo-corrected terms so misspellings like
  // "animie", "valroant", "filpino", "courswork", "discovry", "desgn", "prcing"
  // get the right BM25 boost too.
  if (corrections.length > 0) {
    const correctedText = corrections.map((c) => c.to).join(" ");
    for (const hint of ENTITY_HINTS) {
      if (hint.re.test(correctedText)) {
        for (const id of hint.ids) boostIds.add(id);
        for (const topic of hint.topics) boostTopics.add(topic);
      }
    }
  }

  const wantsTheme = ACTION_THEME_RE.test(text);
  const wantsResume = ACTION_RESUME_RE.test(text);
  const wantsBook = ACTION_BOOK_RE.test(text);
  const wantsEmail = ACTION_EMAIL_RE.test(text);
  const wantsTeardown = ACTION_TEARDOWN_RE.test(text);
  const wantsCoursework = ACTION_COURSEWORK_RE.test(text);
  const wantsContactForm =
    facets.length <= 1 &&
    (ACTION_CONTACT_FORM_RE.test(text) ||
      (tokens.length <= 3 && /^(contact|brief|message)$/i.test(tokens[0] ?? "")));

  // Keep pricing distinct from general business overview when pricing is asked,
  // and keep pet questions above scheduling unless booking/email is explicit.
  if (boostIds.has("offer-pricing") || facets.includes("price")) {
    boostIds.delete("offer-overview");
    boostIds.delete("offer-audience");
    boostTopics.delete("business");
  }
  if (boostTopics.has("pets") && !wantsBook && !wantsEmail) {
    boostIds.delete("offer-contact");
    boostIds.delete("offer-availability");
    boostIds.delete("offer-calls");
    boostTopics.delete("contact");
  }

  return {
    text,
    facets,
    corrections,
    tokens,
    boostIds: [...boostIds],
    boostTopics: [...boostTopics],
    actions: {
      theme: wantsTheme,
      resume: wantsResume,
      contactForm: wantsContactForm,
      book: wantsBook,
      email: wantsEmail,
      teardown: wantsTeardown,
      coursework: wantsCoursework,
    },
    followUpContext: contextTopic,
  };
}

function splitLongParagraph(text, maxWords = 80) {
  const clean = stripEmDash((text ?? "").trim());
  if (!clean) return [];
  const words = clean.split(/\s+/);
  if (words.length <= maxWords) return [clean];
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const buckets = [];
  let current = [];
  let currentCount = 0;
  for (const sentence of sentences) {
    const count = sentence.split(/\s+/).length;
    if (current.length > 0 && currentCount + count > maxWords) {
      buckets.push(current.join(" "));
      current = [sentence];
      currentCount = count;
    } else {
      current.push(sentence);
      currentCount += count;
    }
  }
  if (current.length > 0) buckets.push(current.join(" "));
  return buckets;
}

/**
 * Primary typed-question entry point.
 * Always runs BM25 retrieval (except the pure theme UI toggle), composes
 * varied deterministic phrasing from retrieved facts only, and attaches
 * appropriate cards, links, form/resume actions, and follow-up chips.
 * @param {string} raw
 * @param {any[]} corpus
 * @param {string} [contextTopic]
 * @param {{ turnIndex?: number; repeatCount?: number }} [options]
 */
export function composeGonAnswer(raw, corpus, contextTopic, options = {}) {
  return scrubAnswer(composeGonAnswerInner(raw, corpus, contextTopic, options));
}
function composeGonAnswerInner(raw, corpus, contextTopic, options = {}) {
  const text = (raw ?? "").trim();
  const repeatCount = Number(options?.repeatCount ?? 0) || 0;
  const seed = hashText(text.toLowerCase());
  const signals = extractQuerySignals(text, contextTopic);

  // Pure UI action: theme switch.
  if (signals.actions.theme) {
    const msg = pick(THEME_LINES, seed, 1 + repeatCount);
    return {
      triggerTheme: true,
      topic: "theme",
      messages: [{ kind: "text", text: msg }],
      choices: buildChoices("theme", false, "theme"),
      groundedFacts: msg,
    };
  }

  // Primary BM25 retrieval with entity boosts and follow-up context.
  const result = answerQuery(text, corpus, {
    topic: contextTopic,
    boostIds: signals.boostIds,
    boostTopics: signals.boostTopics,
  });

  // Unknown: honest conversational fallback with zero invented facts or prices.
  if (result.unknown) {
    const lead =
      repeatCount > 0
        ? `${pick(REPEAT_OPENERS, seed, repeatCount)} ${pick(UNKNOWN_LINES, seed, 2 + repeatCount)}`
        : pick(UNKNOWN_LINES, seed, 2);
    const suggestion = result.closest.length
      ? `Closest topics I can cover: ${result.closest.join(", ")}.`
      : "I can talk pricing, shipped apps, concept demos, coursework, or Marco's pets, anime, teams, and games.";
    const followUp = "Or send Marco a brief and he will reply directly.";
    const combined = stripEmDash(`${lead} ${suggestion} ${followUp}`);
    return {
      topic: contextTopic,
      messages: [
        { kind: "text", text: stripEmDash(`${lead} ${suggestion}`) },
        { kind: "text", text: followUp },
      ],
      choices: buildChoices(contextTopic, true, null),
      groundedFacts: combined,
    };
  }

  const primaryTopic = result.topic ?? result.chunks[0]?.topic;
  const category = categoryForTopic(primaryTopic);
  const groundedFacts = stripEmDash(result.chunks.map((c) => c.text).join("\n"));

  // Compose natural varied phrasing without changing any fact or price.
  const firstChunkHasParagraphs =
    result.chunks[0]?.text?.includes("\n\n") && signals.facets.length < 2;
  const sentences = dedupeSentences(result.chunks);
  const rawJoined = sentences.join(" ");
  const isGreetingOrJoke =
    primaryTopic === "joke" ||
    primaryTopic === "greeting" ||
    /^(hey|hi|hello|i am gon|a local website)/i.test(rawJoined);

  const messages = [];
  if (firstChunkHasParagraphs) {
    let paragraphs = result.chunks[0].text
      .split(/\n\n+/)
      .map((p) => stripEmDash(p.trim()))
      .filter(Boolean);
    if (paragraphs.length > 0) {
      if (repeatCount > 0) {
        // Repeat asks (notably "Who is Marco?") must not replay verbatim:
        // rotate paragraph order by repeat count and vary the opener, so
        // the same facts arrive in a genuinely different sequence.
        if (primaryTopic === "personal" && paragraphs.length > 1) {
          const shift = repeatCount % paragraphs.length;
          paragraphs = [...paragraphs.slice(shift), ...paragraphs.slice(0, shift)];
        }
        paragraphs[0] = `${pick(REPEAT_OPENERS, seed, repeatCount)} ${paragraphs[0]}`;
      } else if (category === "services") {
        const pool = OPENERS[category] ?? OPENERS.default;
        const opener = pick(pool, seed, 5);
        if (opener) paragraphs[0] = `${opener} ${paragraphs[0]}`;
      }
    }
    for (const para of paragraphs) {
      for (const bubble of splitLongParagraph(para, 80)) {
        messages.push({ kind: "text", text: bubble });
      }
    }
  } else if (signals.facets.length >= 2 && result.chunks.length >= 2 && !isGreetingOrJoke) {
    const firstChunkSentences = dedupeSentences([result.chunks[0]]).join(" ");
    const restSentences = dedupeSentences(result.chunks.slice(1)).join(" ");
    const opener =
      repeatCount > 0
        ? pick(REPEAT_OPENERS, seed, repeatCount)
        : pick(MULTI_OPENERS, seed, 3);
    const connector = pick(CONNECTORS, seed, 4 + repeatCount);
    for (const bubble of splitLongParagraph(`${opener} ${firstChunkSentences}`, 80)) {
      messages.push({ kind: "text", text: bubble });
    }
    if (restSentences && !firstChunkSentences.toLowerCase().includes(restSentences.toLowerCase())) {
      for (const bubble of splitLongParagraph(`${connector} ${restSentences}`, 80)) {
        messages.push({ kind: "text", text: bubble });
      }
    }
  } else {
    const pool = OPENERS[category] ?? OPENERS.default;
    const opener =
      repeatCount > 0
        ? pick(REPEAT_OPENERS, seed, repeatCount)
        : isGreetingOrJoke || primaryTopic === "pets"
          ? ""
          : pick(pool, seed, 5);
    const leadText = opener ? `${opener} ${rawJoined}` : rawJoined;
    for (const bubble of splitLongParagraph(leadText, 80)) {
      messages.push({ kind: "text", text: bubble });
    }
  }

  // Add a light closer bubble on longer/conversational answers when appropriate.
  const closerPool = CLOSERS[category] ?? CLOSERS.default;
  const shouldAddCloser =
    !firstChunkHasParagraphs &&
    !signals.actions.contactForm &&
    primaryTopic !== "joke" &&
    closerPool.length > 0 &&
    messages.length === 1 &&
    (seed % 2 === 0 || primaryTopic === "greeting" || repeatCount > 0);
  if (shouldAddCloser) {
    messages.push({ kind: "text", text: stripEmDash(pick(closerPool, seed, 6 + repeatCount)) });
  }

  // Attach project card from retrieved chunks when present.
  const cardSlug = result.chunks.find((c) => c.slug)?.slug;
  if (cardSlug) {
    messages.push({ kind: "card", slug: cardSlug });
  }

  // Attach contact form on explicit brief/message requests.
  if (signals.actions.contactForm) {
    messages.push({ kind: "form" });
  }

  // Attach relevant action link (teardown, Calendly, email, coursework, or chunk link).
  const seenHrefs = new Set();
  const pushLink = (label, href) => {
    if (!href || seenHrefs.has(href)) return;
    seenHrefs.add(href);
    messages.push({ kind: "link", label, href });
  };

  if (signals.actions.teardown) {
    const teardownChunk = corpus.find((c) => c.id === "offer-teardown");
    if (teardownChunk?.href) pushLink(teardownChunk.hrefLabel ?? "See the sample teardown", teardownChunk.href);
  }
  if (signals.actions.book) {
    const bookChunk = corpus.find((c) => c.id === "offer-contact");
    if (bookChunk?.href) pushLink(bookChunk.hrefLabel ?? "Book a 30-min call", bookChunk.href);
  }
  if (signals.actions.email) {
    const emailChunk = corpus.find((c) => c.id === "offer-pricing" && c.href?.startsWith("mailto:"));
    if (emailChunk?.href) {
      const addr = emailChunk.href.replace(/^mailto:/i, "");
      pushLink(addr, emailChunk.href);
    }
  }
  if (signals.actions.coursework) {
    const cwChunk = corpus.find((c) => c.id === "coursework-overview");
    if (cwChunk?.href) pushLink(cwChunk.hrefLabel ?? "Open coursework folder", cwChunk.href);
  }
  if (!cardSlug && seenHrefs.size === 0) {
    const chunkLink = result.chunks.find((c) => c.href && c.hrefLabel);
    if (chunkLink) pushLink(chunkLink.hrefLabel, chunkLink.href);
  }

  // Set nodeId for project/resume/contact/services routing in Chat UI.
  let nodeId;
  if (signals.actions.contactForm) nodeId = "contact";
  else if (signals.actions.resume) nodeId = "resume";
  else if (cardSlug) nodeId = cardSlug;
  else if (primaryTopic === "services" || (primaryTopic && primaryTopic.startsWith("sprint-"))) nodeId = "services";
  else if (primaryTopic === "work") nodeId = "work";

  return {
    nodeId,
    messages,
    choices: buildChoices(primaryTopic, false, null),
    showResume: Boolean(signals.actions.resume),
    openResumeWindow: Boolean(signals.actions.resume),
    topic: signals.actions.resume ? "resume" : primaryTopic,
    groundedFacts,
  };
}

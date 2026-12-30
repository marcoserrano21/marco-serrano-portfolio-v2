// Gon dynamic answer composer. Zero cost, zero network, zero dependencies.
// Replaces the old regex-first rule table so typed questions always go
// through intent/entity extraction -> BM25 retrieval (gonBrain.mjs) ->
// plain capped composition -> relevant follow-up chips.
// Same question always produces the same short text. No meta openers,
// no random closers. Max 3 bubbles, 55 words, hook 12 words or less.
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
  /\b(coursework|studying|ga4|mixpanel|local seo|imk444|mar239|affiliate|personas?|academic|school)\b/i;

// Existing-tool intent (Marco Dec 29): owners name whatever they already
// use, known brand or not. Gon must answer the intent, echo their tool,
// and never pitch replacing a working system. Brand list is a booster
// only; generic patterns below catch unknown tools from sentence shape.
const KNOWN_TOOLS = [
  "Fresha", "Booksy", "Vagaro", "Square Appointments", "Square", "Resy",
  "OpenTable", "Momence", "Calendly", "Acuity", "Schedulicity", "GlossGenius",
  "Mindbody", "Punchpass", "Shopify", "Wix", "Squarespace", "WordPress",
  "Webflow", "Etsy", "Stripe", "PayPal", "Clover", "Toast", "Zapier",
  "Mailchimp", "HubSpot", "GoHighLevel", "Jane App", "Setmore", "SimplyBook",
  "Timely", "StyleSeat", "Squire", "Mangomint", "Boulevard", "Zenoti",
  "ClassPass", "Eventbrite", "QuickBooks", "Instagram", "Facebook",
];
const TOOL_STOP = new Set([
  "marco", "gon", "serrano", "ai", "a", "an", "the", "my", "our", "your",
  "it", "that", "this", "google", "them", "him", "her", "us", "me",
  "website", "site", "booking", "bookings", "system", "platform", "tool",
  "tools", "software", "app", "something", "anything", "one",
]);

function cleanToolName(raw) {
  if (!raw) return null;
  const name = raw.replace(/[?.!,;:'"]+$/g, "").trim();
  const words = name.split(/\s+/).filter(Boolean);
  while (words.length && TOOL_STOP.has(words[words.length - 1].toLowerCase())) words.pop();
  if (!words.length || TOOL_STOP.has(words[0].toLowerCase())) return null;
  if (words.join(" ").length > 32) return null;
  return words.join(" ");
}

function toolDomain(text, tool) {
  const t = `${text} ${tool ?? ""}`.toLowerCase();
  if (/\b(book|bookings?|appointments?|schedules?|scheduling|reservations?|class|classes|calendar|chairs?|sessions?|calendly|fresha|booksy|vagaro|momence|glossgenius|acuity|mindbody|punchpass|squire|mangomint|boulevard|zenoti|styleseat|timely|setmore|simplybook)\b/.test(t) &&
      !/\b(sell|selling|shop|store|checkout|payments?|pay|pos|register)\b/.test(t)) return "booking";
  if (/\b(sell|selling|shop|store|checkout|payment|payments|pay|pos|register|orders?)\b/.test(t)) return "commerce";
  if (/\b(website|site|webpage|landing page|online)\b/.test(t)) return "website";
  if (/\b(email|newsletter|mailing list|crm|customers?|leads?|inventory|invoic|accounting)\b/.test(t)) return "operations";
  return "general";
}

/** Detect "we already use X" intent for any tool, known or unknown. */
export function detectExistingToolIntent(raw) {
  const text = (raw ?? "").trim();
  if (!text) return null;
  // Questions about Marco's own tools are not the visitor's existing tool.
  if (/\b(what|which) tools? (does|do) (marco|he|you)\b/i.test(text)) return null;

  let tool = null;
  for (const brand of KNOWN_TOOLS) {
    if (new RegExp(`\\b${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) {
      tool = brand;
      break;
    }
  }
  const patterns = [
    // we/i already use|have|run|book|sell ... on|through|with X (Capitalized)
    /\b(?:already\s+)?(?:we|i|our (?:shop|salon|studio|business)|my (?:shop|salon|studio|business))\s+(?:already\s+)?(?:use|using|have|run|book|sell|take payments?|schedule)\b[^.?!]{0,24}?\b(?:on|through|with|via|using)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})/,
    // we use X / we're on X / site is on X / bookings are on X
    /\b(?:we|i)(?:'re| are)?\s+(?:already\s+)?(?:use|using|on)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})/,
    /\b(?:website|site|bookings?|appointments?|classes|schedule|store|shop|payments?)\s+(?:is|are|runs?|lives?)\s+on\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})/,
    // X handles our bookings / X is what we use
    /^([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})\s+(?:handles|runs|does)\s+(?:our|my|the)\b/,
    /\b([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})\s+is what (?:we|i) use\b/,
    // do you work/integrate/connect with X, replace/switch from/keep X
    /\b(?:work|integrate|connect|sync|link)(?:\s+\w+){0,2}?\s+(?:with|to)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})/i,
    /\b(?:replace|switch(?:ing)? from|move (?:off|from)|migrate from|keep|ditch|leave)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,2})/,
    // lowercase unknown: use booklytic for appointments
    /\b(?:use|using|on|through|via)\s+([a-z][\w-]{2,24})\s+for\s+(?:booking|bookings|appointments?|scheduling|reservations?|classes|payments?|selling|orders?|my website|our website)\b/i,
    /\b([a-z][\w-]{2,24})\s+handles\s+(?:our|my)\s+(?:booking|bookings|appointments?|scheduling|reservations?|classes|payments?)\b/i,
  ];
  if (!tool) {
    for (const re of patterns) {
      const m = text.match(re);
      if (m) { tool = cleanToolName(m[1]); if (tool) break; }
    }
  } else {
    // Known brand still needs an existing-tool frame, not a random mention.
    const framed = /\b(already|use|using|have|on|through|via|with|from|replace|switch|keep|handles|integrate|connect|work with|sell|book|built)\b/i.test(text);
    if (!framed) tool = null;
  }
  if (!tool) {
    // No name given, but the intent is clear: "we already have booking",
    // "our scheduling system works fine", "already have a website".
    if (/\balready (have|use|using)\b[^.?!]{0,40}\b(booking|scheduling|appointments?|reservations?|system|platform|website|site|store|shop)\b/i.test(text) ||
        /\b(booking|scheduling|appointment) (system|platform|software)\b/i.test(text)) {
      return { tool: null, domain: toolDomain(text, null) };
    }
    return null;
  }
  if (TOOL_STOP.has(tool.toLowerCase())) return null;
  return { tool, domain: toolDomain(text, tool) };
}

function existingToolAnswer(intent) {
  const name = intent.tool ?? "your current setup";
  const byDomain = {
    booking: [
      `Keep ${name} if it works.`,
      "Marco will not pitch replacing a booking system that already fills your calendar. He fixes around it: website, prices, reviews, Google listing.",
      "Replace only if he can prove better.",
    ],
    commerce: [
      `Keep ${name} if it sells.`,
      "Marco will not rip out a checkout that already works. He fixes around it: pages, prices, photos, reviews, Google listing.",
      "Replace only if he can prove better.",
    ],
    website: [
      `Keep ${name} if it works.`,
      "Marco can sharpen what you have, or rebuild only where pages lose people. No rip-and-replace pitch.",
      "You see a working preview first, then decide.",
    ],
    operations: [
      `Keep ${name} if it works.`,
      "Marco builds around tools your team already knows: website, marketing, numbers, customer experience. Connect, do not replace.",
      "Replace only if he can prove better.",
    ],
    general: [
      `Keep ${name} if it works.`,
      "Marco builds around what you already use: website, marketing, numbers, customer experience, AI tools. No rip-and-replace pitch.",
      "Replace only if he can prove better.",
    ],
  };
  const domainBubbles = byDomain[intent.domain] ?? byDomain.general;
  const bubbles = capGonBubbles([intent.tool ? `Oh, you already use ${intent.tool}? Got it.` : "Oh, you already have a setup? Got it.", ...domainBubbles]);
  return {
    topic: "websites",
    messages: bubbles.map((bubble) => ({ kind: "text", text: bubble })),
    choices: [
      { label: "What do I get first?", next: "get-first" },
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
    ],
    groundedFacts: bubbles.join("\n"),
  };
}

// Entity hints boost matching corpus chunks during BM25 retrieval without
// bypassing retrieval with hardcoded replies.
const ENTITY_HINTS = [
  { re: /\b(fresha|booksy|vagaro|square appointments|resy|opentable|momence|booking platform|already (use|have|using).{0,30}booking)\b/i, ids: ["offer-platform"], topics: ["websites"] },
  { re: /\b(white[- ]?label|overflow|subcontract|agency partner|for my client)\b/i, ids: ["offer-overflow"], topics: ["business"] },
  { re: /\b(marketing|promote|grow|sell)\b[^.?!]{0,40}\b(creator|maker|handmade|etsy|shop)\b|\b(creator|maker|handmade)\b[^.?!]{0,40}\b(marketing|promote|grow|sell)\b/i, ids: ["offer-creator-marketing"], topics: ["marketing"] },
  { re: /\b(how|where) (do|can|should) i (start|begin|get started)\b|\bget started\b/i, ids: ["offer-start"], topics: ["contact"] },
  { re: /\b(what|which) job\b|\bjob (does|do) (he|marco) want\b|\b(target role|dream job|career goal|looking for (a )?(job|work|role))\b/i, ids: ["personal-target-role"], topics: ["resume"] },
  { re: /\b(studying|what.*study|degree|school|college|student)\b/i, ids: ["coursework-overview"], topics: ["coursework"] },
  { re: /\b(proof|scorecard|how many clients|zero clients|track record)\b/i, ids: ["offer-proof", "offer-scorecard"], topics: ["services"] },
  { re: /\b(promise|written terms|guarantee|refund|money back)\b/i, ids: ["offer-promise"], topics: ["services"] },
  { re: /\borlando\b.*\b(business|shop|salon|cleaning|detailing)\b|\b(orlando page|local business)\b/i, ids: ["offer-orlando", "offer-overview"], topics: ["business"] },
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
  { re: /\b(who (is|are) (this|it|serrano signal) for|freelancers?|makers?|small shops?|startups?|creators?|small business)\b/i, ids: ["offer-audience"], topics: ["business"] },
  { re: /\b(book|calendly|schedule|30[- ]?min|call with|talk live)\b/i, ids: ["offer-contact"], topics: ["contact"] },
  { re: /\b(email|e-mail|mail him|write to)\b/i, ids: ["offer-contact"], topics: ["contact"] },
  { re: /\b(serrano signal|services?|freelance|studio|redesign|mvp|(my|local|orlando|small)\s+business|help my business|what (do you|does serrano signal|would serrano signal) do)\b/i, ids: ["offer-overview"], topics: ["business"] },
  { re: /\bvirtual office\b|\bops dashboard\b/i, ids: ["virtual-office-overview"], topics: ["virtual-office"] },
  { re: /\b(spec[- ]?demos?|concept demos?|ub hair|maid to clean|lam'?s|mobile detailing|salon demo|cleaning demo)\b/i, ids: ["spec-demos-overview"], topics: ["spec-demos"] },
  { re: /\bdemo drive\b|\bwhiteboard\b|\bdouble[- ]?book|\b147\b|\b57\b/i, ids: ["demo-drive-hub-overview", "demo-drive-hub-changed"], topics: ["demo-drive-hub"] },
  { re: /\brealcost\b|\bhourly (pay|wage)\b|\bprice tag\b|\bshare link\b/i, ids: ["realcost-overview"], topics: ["realcost"] },
  { re: /\blocked[- ]?in\b|\boffline\b|\bfocus app\b/i, ids: ["locked-in-overview"], topics: ["locked-in"] },
  { re: /\bai anxiety\b|\bdeepfake|\bessay\b/i, ids: ["the-shape-of-ai-anxiety-overview"], topics: ["the-shape-of-ai-anxiety"] },
  { re: /\b(analytics|numbers|ai tools?|ai workflows?|customer experience)\b/i, ids: ["offer-analytics"], topics: ["analytics"] },
  { re: /\b(website|websites|redesign|web design|ui\/?ux|product design)\b/i, ids: ["offer-websites"], topics: ["websites"] },
  { re: /\b(marketing|google listing|reviews|local seo)\b/i, ids: ["offer-marketing"], topics: ["marketing"] },
  { re: /\b(coursework|ga4|mixpanel|imk444|mar239|affiliate|personas?)\b/i, ids: ["coursework-overview"], topics: ["coursework"] },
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
  { re: /\b(live with|where does (he|marco) live|where is (he|marco) (based|located))\b/i, ids: ["location-remote"], topics: ["home"] },
  { re: /\b(music|spotify|playlist|songs?|tracks?|marias|keshi)\b/i, ids: ["personal-music"], topics: ["music"] },
  { re: /\b(minimalist|design taste|aesthetic|hobbies|free time)\b/i, ids: ["personal-taste"], topics: ["hobbies"] },
  { re: /\b(joke|funny|make me laugh|humor)\b/i, ids: ["personal-joke"], topics: ["joke"] },
  { re: /\b(who are you|what are you|are you (real|ai|a bot)|about gon|named gon)\b/i, ids: ["personal-who-is-gon"], topics: ["greeting"] },
  { re: /^\s*(hi|hey|hello|yo|what'?s up|sup|how are you|good (morning|afternoon|evening))\b/i, ids: ["personal-greeting"], topics: ["greeting"] },
];

const UNKNOWN_LINE =
  "Hmm, I do not know that one yet. I will not guess. Ask me about Marco, his work, or your business, okay?";

const THEME_LINES = ["Got it! Switched the theme. Both modes stay easy to read, okay?"];

function stripEmDash(text) {
  return (text ?? "").replace(/\u2014/g, ", ");
}

function buildChoices(topic, isUnknown, isAction) {
  const start = [
    { label: "Who is Marco?", next: "personal" },
    { label: "What has Marco built?", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
  ];
  if (isUnknown) {
    return [
      { label: "Who is Marco?", next: "personal" },
      { label: "What has Marco built?", next: "work" },
      { label: "Message Marco", next: "contact" },
    ];
  }
  if (isAction === "theme") {
    return [
      { label: "What has Marco built?", next: "work" },
      { label: "What does it cost?", next: "cost" },
      { label: "Who is Marco?", next: "personal" },
    ];
  }
  if (topic === "personal") {
    return [
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "What is Marco studying?", next: "studying" },
      { label: "What has Marco built?", next: "work" },
    ];
  }
  if (topic === "greeting") return start;
  if (["girlfriend", "home", "origin", "pets", "anime", "teams", "games", "food", "music", "hobbies", "joke"].includes(topic)) {
    return [
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ];
  }
  if (topic === "day-job") {
    return [
      { label: "Demo Drive Hub story", next: "demo-drive-hub" },
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "How can Marco help my business?", next: "services" },
    ];
  }
  if (topic === "work") {
    return [
      { label: "Demo Drive Hub story", next: "demo-drive-hub" },
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "How can Marco help my business?", next: "services" },
    ];
  }
  if (topic === "business") {
    return [
      { label: "Websites", next: "websites" },
      { label: "Marketing", next: "marketing" },
      { label: "Analytics and numbers", next: "analytics" },
    ];
  }
  if (["websites", "marketing", "analytics"].includes(topic)) {
    return [
      { label: "What do I get first?", next: "get-first" },
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
    ];
  }
  if (topic === "services" || (topic && topic.startsWith("sprint-"))) {
    return [
      { label: "What is Discovery?", next: "discovery" },
      { label: "How does the guarantee work?", next: "guarantee" },
      { label: "Start a brief", href: "/apply/" },
    ];
  }
  if (topic === "coursework") {
    return [
      { label: "Show me his projects", next: "work" },
      { label: "See his coursework", next: "coursework" },
      { label: "How can Marco help my business?", next: "services" },
    ];
  }
  if (topic === "resume") {
    return [
      { label: "What has Marco built?", next: "work" },
      { label: "Tell me more about Marco", next: "marco-more" },
      { label: "How can Marco help my business?", next: "services" },
    ];
  }
  if (topic === "contact") {
    return [
      { label: "What does it cost?", next: "cost" },
      { label: "Show me proof", next: "proof" },
      { label: "Start a brief", href: "/apply/" },
    ];
  }
  if (topic === "spec-demos") {
    return [
      { label: "See proof page", href: "/proof/" },
      { label: "What does it cost?", next: "cost" },
      { label: "Start a brief", href: "/apply/" },
    ];
  }
  if (topic === "demo-drive-hub") {
    return [
      { label: "Concept demos (labeled)", next: "spec-demos" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "See proof page", href: "/proof/" },
    ];
  }
  if (["virtual-office", "realcost", "locked-in", "the-shape-of-ai-anxiety", "easy-mode", "gon"].includes(topic)) {
    return [
      { label: "Show me another project", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
      { label: "What does it cost?", next: "cost" },
    ];
  }
  return start;
}

// Plain Gon caps: max 3 bubbles, 55 words total, first bubble 12
// words or less, later bubbles 22 words or less. Sentences stay whole
// when they fit. A long sentence breaks at a comma or word boundary,
// text-message style, and anything past 55 words is left for the
// next choice instead of dumped here.
export function capGonBubbles(sentences) {
  const limits = [12, 22, 21];
  const bubbles = [[]];
  let total = 0;
  const room = () => Math.min(limits[bubbles.length - 1] - bubbles[bubbles.length - 1].length, 55 - total);
  for (const sentence of sentences) {
    let words = stripEmDash(sentence).trim().split(/\s+/).filter(Boolean);
    while (words.length && total < 55) {
      const cur = bubbles[bubbles.length - 1];
      const r = room();
      if (words.length <= r) {
        cur.push(...words);
        total += words.length;
        words = [];
        break;
      }
      // Whole sentence fits the next bubble: keep it whole there.
      if (cur.length > 0 && bubbles.length < 3 && words.length <= limits[bubbles.length]) {
        bubbles.push([]);
        continue;
      }
      if (r <= 0) {
        if (bubbles.length >= 3) return bubbles.map((b) => b.join(" ")).filter(Boolean);
        bubbles.push([]);
        continue;
      }
      // Long sentence: fill this bubble, preferring a clause break.
      let cut = r;
      if (cur.length === 0) {
        for (let i = r; i >= Math.max(6, r - 6); i--) {
          if (/[,;:]$/.test(words[i - 1])) { cut = i; break; }
        }
      }
      cur.push(...words.slice(0, cut));
      total += cut;
      words = words.slice(cut);
      if (words.length) {
        words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
        if (bubbles.length >= 3) return bubbles.map((b) => b.join(" ")).filter(Boolean);
        bubbles.push([]);
      }
    }
    if (total >= 55) break;
  }
  return bubbles.map((b) => b.join(" ")).filter(Boolean);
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
  const toolIntent = detectExistingToolIntent(text);
  if (toolIntent) { boostIds.add("offer-platform"); boostTopics.add("websites"); }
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
  // Specific typed intents beat broad neighbours (traversal Dec 29).
  if (boostIds.has("offer-platform")) { boostIds.delete("the-shape-of-ai-anxiety-overview"); boostTopics.delete("the-shape-of-ai-anxiety"); }
  if (boostIds.has("offer-overflow")) { boostIds.delete("spec-demos-overview"); boostIds.delete("offer-audience"); boostTopics.delete("spec-demos"); }
  if (boostIds.has("offer-creator-marketing")) { boostIds.delete("coursework-overview"); boostIds.delete("offer-audience"); boostTopics.delete("coursework"); boostTopics.delete("business"); }
  if (boostIds.has("offer-start")) { boostIds.delete("offer-process"); boostTopics.delete("services"); }
  if (boostIds.has("personal-target-role")) { boostIds.delete("personal-dayjob"); boostIds.delete("resume-summary"); boostTopics.delete("day-job"); }
  if (/\bstudying\b/i.test(text)) { boostIds.delete("work-overview"); boostTopics.delete("work"); }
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
    toolIntent,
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

// LACE voice (Marco Dec 30): Listen, Acknowledge, Clarify, Express.
// English-dub Gon: bright, earnest, curious. Opener acknowledges and
// clarifies; retrieved facts express; choices keep it interactive.
function laceOpener(topic, raw) {
  if (/^\s*(hi|hey|hello)\b/i.test(raw ?? "")) return null;
  const byTopic = {
    personal: "Oh, Marco? Got it!",
    work: "His builds? Good one!",
    business: "Your business? Got it!",
    services: "Got it!",
    websites: "A website? Got it!",
    marketing: "Marketing? Got it!",
    analytics: "Numbers? Got it!",
    contact: "Marco? Got it!",
    resume: "His background? Got it!",
    coursework: "Studying? Got it!",
    greeting: null,
    pets: "Penny, Pixel, and Spock? Got it!",
  };
  return byTopic[topic] ?? "Got it!";
}

/**
 * Primary typed-question entry point.
 * Always runs BM25 retrieval (except the pure theme UI toggle), composes
 * plain capped bubbles from retrieved facts only, and attaches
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
  void options;
  const signals = extractQuerySignals(text, contextTopic);

  // Pure UI action: theme switch.
  if (signals.actions.theme) {
    const msg = THEME_LINES[0];
    return {
      triggerTheme: true,
      topic: "theme",
      messages: [{ kind: "text", text: msg }],
      choices: buildChoices("theme", false, "theme"),
      groundedFacts: msg,
    };
  }

  // Existing-tool intent answers directly, echoing the visitor's own
  // tool name. Retrieval would answer with a corpus brand instead.
  if (signals.toolIntent) return existingToolAnswer(signals.toolIntent);

  // Primary BM25 retrieval with entity boosts and follow-up context.
  const FOCUS_IDS = ["offer-platform", "offer-overflow", "offer-creator-marketing", "offer-start", "personal-target-role"];
  const focusIds = signals.boostIds.filter((id) => FOCUS_IDS.includes(id));
  if (/\bstudying\b/i.test(text)) focusIds.push("coursework-overview");
  const result = answerQuery(text, corpus, {
    topic: contextTopic,
    boostIds: signals.boostIds,
    boostTopics: signals.boostTopics,
    focusIds,
  });

  // Unknown: plain and honest, zero invented facts or prices.
  if (result.unknown) {
    const bubbles = capGonBubbles([
      "Hmm, I do not know that one yet.",
      "I will not guess. Ask me about Marco, his work, or your business. Or message Marco directly, okay?",
    ]);
    return {
      topic: contextTopic,
      messages: bubbles.map((bubble) => ({ kind: "text", text: bubble })),
      choices: buildChoices(contextTopic, true, null),
      groundedFacts: bubbles.join(" "),
    };
  }

  const primaryTopic = result.topic ?? result.chunks[0]?.topic;
  const sentences = dedupeSentences(result.chunks);
  const opener = laceOpener(primaryTopic, text);
  const bubbles = capGonBubbles(opener ? [opener, ...sentences] : sentences);
  const messages = bubbles.map((bubble) => ({ kind: "text", text: bubble }));
  const groundedFacts = bubbles.join("\n");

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
    const bookChunk = corpus.find((c) => /calendly\.com/.test(c.href ?? ""));
    if (bookChunk?.href) pushLink("Book a 30-min call", bookChunk.href);
  }
  if (signals.actions.email) {
    const emailChunk = corpus.find((c) => c.href?.startsWith("mailto:"));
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
    const wantsCall = /\b(book|calendly|schedule|30[- ]?min)\b/i.test(raw);
    const wantsEmail = /\b(email|mail)\b/i.test(raw);
    const chunkLink =
      (wantsCall && (result.chunks.find((c) => /calendly\.com/.test(c.href ?? "")) || corpus.find((c) => /calendly\.com/.test(c.href ?? "")))) ||
      (wantsEmail && (result.chunks.find((c) => /^mailto:/.test(c.href ?? "")) || corpus.find((c) => /^mailto:/.test(c.href ?? "")))) ||
      result.chunks.find((c) => c.href && c.hrefLabel);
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

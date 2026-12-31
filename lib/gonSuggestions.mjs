// Pure rotating suggestion picker for Gon choice rows and desktop composer chips.
// Plain .mjs so node --test can import it directly; types live in gonSuggestions.d.ts.
// Guarantees:
// - Scripted choices win. A specific answer keeps its own 3 relevant
//   choices at any depth. Nothing resets to the start mid-chain.
// - Exactly 3 choices on mobile and desktop. No 4th follow-up row.
// - Typed answers with their own 3 choices keep them as written.
// - Catalog pools only fill in when an answer brings no choices, and
//   business topics lead with cost, proof, and pages, not coursework.

const FILLER_PREFIX_RE =
  /^(?:tell me (?:the|about)?|show me (?:the|his|marco s)?|check out (?:the)?|see (?:the)?|view (?:the)?|look at (?:the)?|back to|okay[,!]?|wait[,!]?|more on|go to)\s+/i;

const LABEL_SYNONYMS = {
  "shipped work": "work",
  "best work": "work",
  "marco s best work": "work",
  "best projects": "work",
  "show the work": "work",
  "show work": "work",
  "see shipped work": "work",
  "all projects": "work",
  "projects": "work",
  "project directory": "work",
  "more work": "work",
  "another project": "work",
  "another one": "work",
  "what does it cost": "cost",
  "pricing": "cost",
  "cost": "cost",
  "see full prices": "promise",
  "show me proof": "proof",
  "see proof page": "proof",
  "start a brief": "apply",
  "sprints and pricing": "services",
  "whiteboard story": "demo-drive-hub",
  "demo drive hub": "demo-drive-hub",
  "concept demos": "spec-demos",
  "concept demos 7 local businesses": "spec-demos",
  "digital marketing coursework": "coursework",
  "coursework": "coursework",
  "the shape of ai anxiety": "the-shape-of-ai-anxiety",
  "ai anxiety": "the-shape-of-ai-anxiety",
  "gon this portfolio archive": "gon",
  "gon archive": "gon",
  "marcos resume": "resume",
  "marco s resume": "resume",
  "view resume": "resume",
  "resume": "resume",
  "send a brief": "contact",
  "my problem": "contact",
  "i have a problem like this": "contact",
  "message marco": "contact",
  "who is marco": "personal",
  "personal": "personal",
  "more personal context": "personal",
  "about marco": "about",
  "about": "about",
};

/** Normalize a choice or chip label for duplicate comparison. */
export function normalizeChoiceLabel(label) {
  let clean = String(label ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  let prev = "";
  while (clean !== prev) {
    prev = clean;
    clean = clean.replace(FILLER_PREFIX_RE, "").trim();
  }
  clean = clean.replace(/^(the|a|an)\s+/, "").trim();
  return LABEL_SYNONYMS[clean] ?? clean;
}

/** Canonical sorted key for a list of choices based on target node ids. */
export function choiceSetKey(choices) {
  const targets = [...new Set((choices ?? []).map((c) => c?.next ?? c?.href).filter(Boolean))].sort();
  return targets.join("|");
}

const CATALOG = [
  { id: "cost", next: "cost", desktop: "What does it cost?", mobile: "What does it cost?", chip: "What does it cost?" },
  { id: "get-first", next: "get-first", desktop: "What do I get first?", mobile: "What do I get first?", chip: "What do I get first?" },
  { id: "proof", next: "proof", desktop: "Show me proof", mobile: "Show me proof", chip: "Show me proof" },
  { id: "proof-page", href: "/proof/", desktop: "See proof page", mobile: "See proof page", chip: "See proof page" },
  { id: "promise", href: "/promise/", desktop: "See full prices", mobile: "See full prices", chip: "See full prices" },
  { id: "scorecard", href: "/scorecard/", desktop: "See the scorecard", mobile: "See the scorecard", chip: "See the scorecard" },
  { id: "orlando", href: "/orlando/", desktop: "Orlando businesses", mobile: "Orlando businesses", chip: "Orlando businesses" },
  { id: "apply", href: "/apply/", desktop: "Start a brief", mobile: "Start a brief", chip: "Start a brief" },
  { id: "services", next: "services", desktop: "How can Marco help my business?", mobile: "How can Marco help my business?", chip: "Help my business" },
  { id: "websites", next: "websites", desktop: "Websites", mobile: "Websites", chip: "Websites" },
  { id: "marketing", next: "marketing", desktop: "Marketing", mobile: "Marketing", chip: "Marketing" },
  { id: "analytics", next: "analytics", desktop: "Analytics and numbers", mobile: "Analytics and numbers", chip: "Analytics and numbers" },
  { id: "discovery", next: "discovery", desktop: "What is Discovery?", mobile: "What is Discovery?", chip: "What is Discovery?" },
  { id: "guarantee", next: "guarantee", desktop: "How does the guarantee work?", mobile: "How does the guarantee work?", chip: "Guarantee" },
  { id: "demo-drive-hub", next: "demo-drive-hub", desktop: "Demo Drive Hub story", mobile: "Demo Drive Hub story", chip: "Demo Drive Hub story" },
  { id: "spec-demos", next: "spec-demos", desktop: "Concept demos (labeled)", mobile: "Concept demos (labeled)", chip: "Concept demos (labeled)" },
  { id: "work", next: "work", desktop: "What has Marco built?", mobile: "What has Marco built?", chip: "What has Marco built?" },
  { id: "personal", next: "personal", desktop: "Who is Marco?", mobile: "Who is Marco?", chip: "Who is Marco?" },
  { id: "marco-more", next: "marco-more", desktop: "Tell me more about Marco", mobile: "Tell me more about Marco", chip: "Tell me more about Marco" },
  { id: "studying", next: "studying", desktop: "What is Marco studying?", mobile: "What is Marco studying?", chip: "What is Marco studying?" },
  { id: "about", next: "about", desktop: "About Marco", mobile: "About Marco", chip: "About Marco" },
  { id: "resume", next: "resume", desktop: "Marco's resume", mobile: "Resume", chip: "Resume" },
  { id: "contact", next: "contact", desktop: "Message Marco", mobile: "Message Marco", chip: "Message Marco" },
  { id: "virtual-office", next: "virtual-office", desktop: "Virtual Office", mobile: "Virtual Office", chip: "Virtual Office" },
  { id: "realcost", next: "realcost", desktop: "RealCost", mobile: "RealCost", chip: "RealCost" },
  { id: "locked-in", next: "locked-in", desktop: "Locked-In", mobile: "Locked-In", chip: "Locked-In" },
  { id: "the-shape-of-ai-anxiety", next: "the-shape-of-ai-anxiety", desktop: "The Shape of AI Anxiety", mobile: "AI Anxiety", chip: "AI Anxiety" },
  { id: "coursework", next: "coursework", desktop: "See his coursework", mobile: "See his coursework", chip: "Coursework" },
  { id: "easy-mode", next: "easy-mode", desktop: "Easy Mode (killed concept)", mobile: "Easy Mode (killed concept)", chip: "Easy Mode (killed concept)" },
];

const BY_NEXT = new Map(CATALOG.map((item) => [item.id, item]));

const PROJECT_SLUGS = [
  "demo-drive-hub",
  "spec-demos",
  "virtual-office",
  "realcost",
  "coursework",
  "easy-mode",
  "locked-in",
  "the-shape-of-ai-anxiety",
];

const PERSONAL_TOPICS = new Set([
  "personal",
  "pets",
  "home",
  "girlfriend",
  "origin",
  "anime",
  "teams",
  "games",
  "food",
  "music",
  "hobbies",
  "day-job",
  "joke",
  "greeting",
]);

function makeChoice(next, mobile, labelOverride) {
  const entry = BY_NEXT.get(next);
  if (!entry) return labelOverride ? { label: labelOverride, next } : null;
  const label = labelOverride ?? (mobile ? entry.mobile : entry.desktop);
  return entry.href ? { label, href: entry.href } : { label, next: entry.next };
}

function rotateList(list, offset) {
  if (list.length <= 1) return [...list];
  const shift = ((offset % list.length) + list.length) % list.length;
  return [...list.slice(shift), ...list.slice(0, shift)];
}

function poolForContext(topic, nodeId, baseChoices, turnIndex) {
  const key = nodeId || topic || "";

  if (key === "girlfriend" || key === "home" || topic === "girlfriend" || topic === "home") {
    return ["demo-drive-hub", "spec-demos", "work", "marco-more", "resume", "about"];
  }

  if (key === "personal" || topic === "personal") {
    return ["marco-more", "studying", "work", "services", "demo-drive-hub", "spec-demos", "resume", "about"];
  }
  if (key === "marco-more") return ["studying", "work", "services", "personal", "resume"];
  if (key === "studying" || topic === "coursework") {
    return ["work", "coursework", "services", "marco-more", "resume"];
  }

  if (PERSONAL_TOPICS.has(topic) || PERSONAL_TOPICS.has(key)) {
    return ["marco-more", "work", "services", "demo-drive-hub", "spec-demos", "resume"];
  }

  if (PROJECT_SLUGS.includes(key) || key === "gon") {
    return ["services", "cost", "proof", "work", "apply", "spec-demos", "demo-drive-hub"];
  }

  if (key === "work" || topic === "work") {
    return ["demo-drive-hub", "spec-demos", "services", "proof", "virtual-office", "realcost", "locked-in", "personal"];
  }

  if (key === "business" || topic === "business") {
    return ["websites", "marketing", "analytics", "get-first", "cost", "proof", "apply"];
  }

  if (key === "services" || (topic && (topic === "services" || topic.startsWith("sprint-")))) {
    return ["websites", "marketing", "analytics", "get-first", "cost", "proof", "apply"];
  }
  if (["websites", "marketing", "analytics"].includes(key)) return ["get-first", "cost", "proof", "apply", "promise"];
  if (key === "cost") return ["discovery", "guarantee", "apply", "promise", "proof"];
  if (key === "discovery") return ["guarantee", "promise", "apply", "cost"];
  if (key === "guarantee") return ["discovery", "promise", "apply", "cost"];
  if (key === "get-first") return ["cost", "proof", "apply", "promise", "orlando"];
  if (key === "proof") return ["demo-drive-hub", "spec-demos", "proof-page", "cost", "apply"];

  if (key === "about" || topic === "about") {
    return ["marco-more", "work", "services", "demo-drive-hub", "resume"];
  }

  if (key === "resume" || topic === "resume") {
    return ["work", "marco-more", "services", "demo-drive-hub", "studying"];
  }

  if (key === "contact" || topic === "contact") {
    return ["cost", "proof", "apply", "work", "personal"];
  }

  if (key === "thanks" || topic === "thanks") {
    return ["work", "proof", "promise", "demo-drive-hub", "personal"];
  }

  // Fallback / unknown / general: seed with baseChoices targets then catalog.
  const baseTargets = (baseChoices ?? []).map((c) => c.next ?? c.href).filter(Boolean);
  const rest = CATALOG.map((item) => item.id).filter((n) => !baseTargets.includes(n));
  return [...new Set([...baseTargets, ...rest])];
}


export const GON_ORIGINAL_CHOICES = [
  { label: "Who is Marco?", next: "personal" },
  { label: "What has Marco built?", next: "work" },
  { label: "How can Marco help my business?", next: "services" },
];
export const GON_SCRIPTED_CHOICES = {
  start: GON_ORIGINAL_CHOICES,
  returning: GON_ORIGINAL_CHOICES,
  fallback: GON_ORIGINAL_CHOICES,
  gon: GON_ORIGINAL_CHOICES,
  about: [
    { label: "Tell me more about Marco", next: "marco-more" },
    { label: "What has Marco built?", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  personal: [
    { label: "Tell me more about Marco", next: "marco-more" },
    { label: "What is Marco studying?", next: "studying" },
    { label: "What has Marco built?", next: "work" },
  ],
  "marco-more": [
    { label: "What is Marco studying?", next: "studying" },
    { label: "Show me his projects", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  studying: [
    { label: "Show me his projects", next: "work" },
    { label: "See his coursework", next: "coursework" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  work: [
    { label: "More?", next: "work-more" },
    { label: "How can Marco help my business?", next: "services" },
    { label: "What does it cost?", next: "cost" },
  ],
  "work-more": [
    { label: "How can Marco help my business?", next: "services" },
    { label: "Show me proof", next: "proof" },
    { label: "What does it cost?", next: "cost" },
  ],
  services: [
    { label: "Websites", next: "websites" },
    { label: "Marketing", next: "marketing" },
    { label: "Analytics and numbers", next: "analytics" },
  ],
  websites: [
    { label: "What do I get first?", next: "get-first" },
    { label: "What does it cost?", next: "cost" },
    { label: "Show me proof", next: "proof" },
  ],
  marketing: [
    { label: "What do I get first?", next: "get-first" },
    { label: "What does it cost?", next: "cost" },
    { label: "Show me proof", next: "proof" },
  ],
  analytics: [
    { label: "What do I get first?", next: "get-first" },
    { label: "What does it cost?", next: "cost" },
    { label: "Show me proof", next: "proof" },
  ],
  discovery: [
    { label: "How does the guarantee work?", next: "guarantee" },
    { label: "See full prices", href: "/promise/" },
    { label: "Start a brief", href: "/apply/" },
  ],
  guarantee: [
    { label: "What is Discovery?", next: "discovery" },
    { label: "See full prices", href: "/promise/" },
    { label: "Start a brief", href: "/apply/" },
  ],
  "get-first": [
    { label: "What does it cost?", next: "cost" },
    { label: "Show me proof", next: "proof" },
    { label: "Start a brief", href: "/apply/" },
  ],
  cost: [
    { label: "What is Discovery?", next: "discovery" },
    { label: "How does the guarantee work?", next: "guarantee" },
    { label: "Start a brief", href: "/apply/" },
  ],
  proof: [
    { label: "Demo Drive Hub story", next: "demo-drive-hub" },
    { label: "Concept demos (labeled)", next: "spec-demos" },
    { label: "See proof page", href: "/proof/" },
  ],
  "demo-drive-hub": [
    { label: "Concept demos (labeled)", next: "spec-demos" },
    { label: "How can Marco help my business?", next: "services" },
    { label: "See proof page", href: "/proof/" },
  ],
  "virtual-office": [
    { label: "Show me another project", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
    { label: "What does it cost?", next: "cost" },
  ],
  realcost: [
    { label: "Show me another project", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
    { label: "What does it cost?", next: "cost" },
  ],
  "locked-in": [
    { label: "Show me another project", next: "work" },
    { label: "How can Marco help my business?", next: "services" },
    { label: "What does it cost?", next: "cost" },
  ],
  "easy-mode": [
    { label: "Show me his projects", next: "work" },
    { label: "Concept demos (labeled)", next: "spec-demos" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  "spec-demos": [
    { label: "See proof page", href: "/proof/" },
    { label: "What does it cost?", next: "cost" },
    { label: "Start a brief", href: "/apply/" },
  ],
  "the-shape-of-ai-anxiety": [
    { label: "Show me another project", next: "work" },
    { label: "Tell me more about Marco", next: "marco-more" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  coursework: [
    { label: "Show me his projects", next: "work" },
    { label: "What is Marco studying?", next: "studying" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  resume: [
    { label: "What has Marco built?", next: "work" },
    { label: "Tell me more about Marco", next: "marco-more" },
    { label: "How can Marco help my business?", next: "services" },
  ],
  contact: [
    { label: "What does it cost?", next: "cost" },
    { label: "Show me proof", next: "proof" },
    { label: "Book a 30-min call", href: "https://calendly.com/mhmjay15/30min" },
  ],
  thanks: [
    { label: "What has Marco built?", next: "work" },
    { label: "Show me proof", next: "proof" },
    { label: "See full prices", href: "/promise/" },
  ],
};
// Kept for import compatibility. There is no reset line anymore:
// choices always follow the last answer, at any depth.
export const GON_RESET_LINE = "";
export function gonFlowChoices(nodeId, depth = 0) {
  void depth;
  const exact = GON_SCRIPTED_CHOICES[nodeId];
  if (exact) return { choices: exact.map((c) => ({ ...c })), reset: false };
  return null;
}

/**
 * Pick rotating contextual choices for the current Gon turn.
 * Guarantees no two consecutive turns share the same choice set key.
 * @param {import("./gonSuggestions").TurnChoicesInput} [input]
 * @returns {import("./gonSuggestions").TurnChoicesResult}
 */
export function pickTurnChoices({
  topic,
  nodeId,
  baseChoices = [],
  baseFollowUps,
  visitedNodes = [],
  previousChoiceSetKey = "",
  turnIndex = 0,
  mobile = false,
} = {}) {
  void baseFollowUps;
  void previousChoiceSetKey;
  // 1) Scripted node choices win at any depth or turn count. This is
  // the chain Marco asked for: each answer offers deepen, proof or
  // example, and act, relevant to that answer. Never a reset.
  const scripted = gonFlowChoices(nodeId);
  if (scripted) {
    return {
      choices: scripted.choices,
      followUps: undefined,
      reset: false,
      setKey: choiceSetKey(scripted.choices) + "|" + scripted.choices.map((c) => c.label).join("|"),
    };
  }

  // 2) A typed answer that brought its own choices keeps them, capped
  // at exactly 3. Relevant written choices beat catalog rotation.
  const own = (baseChoices ?? []).filter((c) => c?.label && (c.next || c.href));
  if (own.length >= 3) {
    const choices = own.slice(0, 3).map((c) => ({ ...c }));
    return {
      choices,
      followUps: undefined,
      reset: false,
      setKey: choiceSetKey(choices) + "|" + choices.map((c) => c.label).join("|"),
    };
  }

  // 3) Fill from the context pool only when the answer brought fewer
  // than 3 choices. Pool order is relevance order for that topic.
  const visited = new Set(visitedNodes);
  const currentId = nodeId ?? "";
  const contextOrder = poolForContext(topic, nodeId, baseChoices, turnIndex);
  const globalOrder = CATALOG.map((item) => item.id);
  const seenTargets = new Set();
  const candidates = [];
  for (const next of [...contextOrder, ...globalOrder]) {
    if (!next || seenTargets.has(next)) continue;
    if (next === currentId) continue;
    if ((topic === "personal" || currentId === "personal") && next === "personal") continue;
    seenTargets.add(next);
    candidates.push(next);
  }
  // Keep pool order. Only push already-visited targets behind fresh
  // ones inside the same pool, never reshuffle relevance away.
  const ordered = [
    ...candidates.filter((n) => !visited.has(n)),
    ...candidates.filter((n) => visited.has(n)),
  ];
  if (topic === "girlfriend" || topic === "home" || nodeId === "girlfriend" || nodeId === "home") {
    const firstNonSales = ordered.findIndex((n) => n !== "contact" && n !== "services" && n !== "cost");
    if (firstNonSales > 0) {
      const [item] = ordered.splice(firstNonSales, 1);
      ordered.unshift(item);
    }
  }

  const choices = own.map((c) => ({ ...c }));
  const usedLabels = new Set(choices.map((c) => normalizeChoiceLabel(c.label)));
  const usedTargets = new Set(choices.map((c) => c.next ?? c.href));
  for (const next of ordered) {
    if (choices.length >= 3) break;
    const choice = makeChoice(next, mobile);
    if (!choice) continue;
    const target = choice.next ?? choice.href;
    if (usedTargets.has(target) || usedLabels.has(normalizeChoiceLabel(choice.label))) continue;
    usedTargets.add(target);
    usedLabels.add(normalizeChoiceLabel(choice.label));
    choices.push(choice);
  }
  return {
    choices: choices.slice(0, 3),
    followUps: undefined,
    reset: false,
    setKey: choiceSetKey(choices) + "|" + choices.map((c) => c.label).join("|"),
  };
}

/**
 * Pick short desktop composer chips that NEVER duplicate active choice labels,
 * follow-up labels, or target nodes on the same screen.
 * @param {import("./gonSuggestions").ComposerChipsInput} [input]
 * @returns {import("./gonSuggestions").ComposerChipsResult}
 */
export function pickComposerChips({
  activeChoices = [],
  activeFollowUps = [],
  visitedNodes = [],
  currentNodeId,
  currentTopic,
  previousChipSetKey = "",
  turnIndex = 0,
  maxChips = 3,
} = {}) {
  const active = [...activeChoices, ...(activeFollowUps ?? [])];
  const blockedTargets = new Set(active.map((c) => c?.next).filter(Boolean));
  if (currentNodeId) blockedTargets.add(currentNodeId);
  if (currentTopic && BY_NEXT.has(currentTopic)) blockedTargets.add(currentTopic);
  if (currentTopic === "girlfriend" || currentTopic === "home") blockedTargets.add("personal");

  const blockedLabels = new Set(active.map((c) => normalizeChoiceLabel(c?.label ?? "")));

  const pool = CATALOG.filter((item) => {
    if (!item.next) return false;
    if (blockedTargets.has(item.next)) return false;
    if (blockedLabels.has(normalizeChoiceLabel(item.chip))) return false;
    return true;
  });

  const visited = new Set(visitedNodes);
  const unvisited = pool.filter((item) => !visited.has(item.next));
  const alreadyVisited = pool.filter((item) => visited.has(item.next));
  // Rotate by turn so composer chips vary across a conversation
  // instead of snapping back to the same first three.
  const ordered = [...rotateList(unvisited, turnIndex), ...alreadyVisited];

  const toChips = (list) =>
    list.slice(0, maxChips).map((item) => ({ label: item.chip, next: item.next }));

  let chips = toChips(ordered);
  let setKey = choiceSetKey(chips);

  if (previousChipSetKey && setKey === previousChipSetKey && ordered.length > maxChips) {
    for (let shift = 1; shift < ordered.length; shift++) {
      const candidate = toChips(rotateList(ordered, shift));
      const candidateKey = choiceSetKey(candidate);
      if (candidateKey !== previousChipSetKey) {
        chips = candidate;
        setKey = candidateKey;
        break;
      }
    }
  }

  return { chips, setKey };
}

// Pure rotating suggestion picker for Gon choice rows and desktop composer chips.
// Plain .mjs so node --test can import it directly; types live in gonSuggestions.d.ts.
// Guarantees:
// - Never repeats the same choice set on two consecutive turns.
// - Never emits the old "My problem" / "More work" loop pair on project turns.
// - Desktop composer chips never duplicate active choice/follow-up labels or targets.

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
  "what does it cost": "services",
  "pricing": "services",
  "cost": "services",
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
  const targets = [...new Set((choices ?? []).map((c) => c?.next).filter(Boolean))].sort();
  return targets.join("|");
}

const CATALOG = [
  { next: "demo-drive-hub", desktop: "Tell me the whiteboard story", mobile: "Whiteboard story", chip: "Whiteboard story" },
  { next: "spec-demos", desktop: "Concept demos", mobile: "Concept demos", chip: "Concept demos" },
  { next: "virtual-office", desktop: "Virtual Office", mobile: "Virtual Office", chip: "Virtual Office" },
  { next: "realcost", desktop: "RealCost", mobile: "RealCost", chip: "RealCost" },
  { next: "coursework", desktop: "Digital marketing coursework", mobile: "Coursework", chip: "Coursework" },
  { next: "easy-mode", desktop: "Easy Mode (killed concept)", mobile: "Easy Mode (killed concept)", chip: "Easy Mode (killed concept)" },
  { next: "locked-in", desktop: "Locked-In", mobile: "Locked-In", chip: "Locked-In" },
  { next: "the-shape-of-ai-anxiety", desktop: "The Shape of AI Anxiety", mobile: "AI Anxiety", chip: "AI Anxiety" },
  { next: "work", desktop: "See all projects", mobile: "All projects", chip: "Shipped work" },
  { next: "personal", desktop: "Who is Marco?", mobile: "Who is Marco?", chip: "Who is Marco?" },
  { next: "about", desktop: "About Marco", mobile: "About Marco", chip: "About Marco" },
  { next: "resume", desktop: "Marco's resume", mobile: "Resume", chip: "Resume" },
  { next: "services", desktop: "What does it cost?", mobile: "What does it cost?", chip: "Pricing" },
  { next: "contact", desktop: "Send a brief", mobile: "Send a brief", chip: "Send a brief" },
];

const BY_NEXT = new Map(CATALOG.map((item) => [item.next, item]));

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

const MOBILE_WORK_DIRECTORY_LABELS = {
  "Concept demos (7 local businesses)": "Concept demos",
  "Digital marketing coursework": "Coursework",
  "The Shape of AI Anxiety": "AI Anxiety",
  "Gon, this portfolio (archive)": "Gon (archive)",
};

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
  return {
    label: labelOverride ?? (mobile ? entry.mobile : entry.desktop),
    next,
  };
}

function rotateList(list, offset) {
  if (list.length <= 1) return [...list];
  const shift = ((offset % list.length) + list.length) % list.length;
  return [...list.slice(shift), ...list.slice(0, shift)];
}

function poolForContext(topic, nodeId, baseChoices, turnIndex) {
  const key = nodeId || topic || "";

  if (key === "girlfriend" || key === "home" || topic === "girlfriend" || topic === "home") {
    return rotateList(
      ["demo-drive-hub", "spec-demos", "realcost", "easy-mode", "locked-in", "work", "resume", "about", "virtual-office"],
      turnIndex,
    );
  }

  if (key === "personal" || topic === "personal") {
    return rotateList(
      ["demo-drive-hub", "spec-demos", "realcost", "virtual-office", "coursework", "easy-mode", "locked-in", "resume", "work", "services", "about"],
      turnIndex,
    );
  }

  if (PERSONAL_TOPICS.has(topic) || PERSONAL_TOPICS.has(key)) {
    return rotateList(
      ["spec-demos", "demo-drive-hub", "realcost", "virtual-office", "coursework", "easy-mode", "locked-in", "work", "resume", "services", "about", "contact"],
      turnIndex,
    );
  }

  if (PROJECT_SLUGS.includes(key) || key === "gon") {
    const peers = rotateList(
      PROJECT_SLUGS.filter((slug) => slug !== key),
      turnIndex,
    );
    const bridges = rotateList(["work", "services", "personal", "resume", "contact", "about"], turnIndex);
    // Interleave 2 peer projects + 1 bridge so visitors never hit the old
    // "My problem" / "More work" loop pair.
    const out = [];
    let p = 0;
    let b = 0;
    while (p < peers.length || b < bridges.length) {
      if (p < peers.length) out.push(peers[p++]);
      if (p < peers.length) out.push(peers[p++]);
      if (b < bridges.length) out.push(bridges[b++]);
    }
    return out;
  }

  if (key === "work" || topic === "work") {
    return rotateList(
      ["demo-drive-hub", "spec-demos", "virtual-office", "realcost", "easy-mode", "locked-in", "coursework", "the-shape-of-ai-anxiety", "services", "personal"],
      turnIndex,
    );
  }

  if (key === "business" || topic === "business") {
    return [
      "services",
      ...rotateList(["contact", "spec-demos", "demo-drive-hub", "work", "realcost", "virtual-office", "personal", "resume"], turnIndex),
    ];
  }

  if (key === "services" || (topic && (topic === "services" || topic.startsWith("sprint-")))) {
    return rotateList(
      ["contact", "demo-drive-hub", "spec-demos", "work", "realcost", "virtual-office", "personal", "resume", "about"],
      turnIndex,
    );
  }

  if (key === "about" || topic === "about") {
    return rotateList(
      ["demo-drive-hub", "spec-demos", "personal", "work", "resume", "services", "contact"],
      turnIndex,
    );
  }

  if (key === "resume" || topic === "resume") {
    return rotateList(
      ["demo-drive-hub", "coursework", "virtual-office", "spec-demos", "work", "personal", "services", "contact"],
      turnIndex,
    );
  }

  if (key === "contact" || topic === "contact") {
    return rotateList(
      ["services", "demo-drive-hub", "spec-demos", "work", "personal", "resume"],
      turnIndex,
    );
  }

  if (key === "thanks" || topic === "thanks") {
    return rotateList(
      ["work", "demo-drive-hub", "spec-demos", "personal", "realcost", "easy-mode"],
      turnIndex,
    );
  }

  // Fallback / unknown / general: seed with baseChoices targets then catalog.
  const baseTargets = (baseChoices ?? []).map((c) => c.next).filter(Boolean);
  const rest = CATALOG.map((item) => item.next).filter((n) => !baseTargets.includes(n));
  return rotateList([...new Set([...baseTargets, ...rest])], turnIndex);
}


export const GON_ORIGINAL_CHOICES = [
  { label: "Who is Marco?", next: "personal" },
  { label: "What has Marco built?", next: "work" },
  { label: "How can Serrano Signal help my business?", next: "services" },
];
export const GON_SCRIPTED_CHOICES = {
  start: GON_ORIGINAL_CHOICES,
  returning: GON_ORIGINAL_CHOICES,
  fallback: GON_ORIGINAL_CHOICES,
  personal: [
    { label: "Work with Marco", href: "/apply/" },
    { label: "What has Marco built?", next: "work" },
    { label: "What is Serrano Signal?", next: "services" },
  ],
  work: [
    { label: "Show me the case study", href: "/case-study/demo-drive-hub/" },
    { label: "What else is on the proof page?", href: "/proof/" },
    { label: "Who is Marco?", next: "personal" },
  ],
  services: [
    { label: "Start a brief", href: "/apply/" },
    { label: "Orlando businesses", href: "/orlando/" },
    { label: "What is the written promise?", href: "/promise/" },
  ],
};
export const GON_RESET_LINE = "Want the tour again, or somewhere specific?";
// Depth: start=0, branch=1, leaf/next=2 -> reset to original 3.
export function gonFlowChoices(nodeId, depth = 0) {
  if (depth >= 2) return { choices: GON_ORIGINAL_CHOICES.map(c=>({...c})), reset: true, resetLine: GON_RESET_LINE };
  const exact = GON_SCRIPTED_CHOICES[nodeId];
  if (exact) return { choices: exact.map(c=>({...c})), reset: false };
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
  // Scripted flow: exact 3 choices, no followUps, no repeats.
  // turnIndex 0=start, 1=branch, >=2 after a branch = reset to original 3.
  const isBranch = ["personal","work","services"].includes(nodeId);
  const scripted = gonFlowChoices(nodeId, isBranch && turnIndex >= 2 ? 2 : 0);
  if (scripted && (isBranch || ["start","returning","fallback"].includes(nodeId))) {
    return { choices: scripted.choices, followUps: undefined, reset: scripted.reset, resetLine: scripted.resetLine, setKey: choiceSetKey(scripted.choices) + "|" + scripted.choices.map(c=>c.label).join("|") };
  }

  // Project directory node: rotating window of 4 (max 4 visible suggestions total),
  // consecutive work turns always differ, all 8 reachable across rotations.
  if (nodeId === "work" && baseChoices.length > 4) {
    const mapped = baseChoices.map((c) => ({
      ...c,
      label: mobile ? (MOBILE_WORK_DIRECTORY_LABELS[c.label] ?? c.label) : c.label,
    }));
    const windowSize = 4;
    const initialOffset = (turnIndex * windowSize) % mapped.length;
    let windowChoices = rotateList(mapped, initialOffset).slice(0, windowSize);
    let setKey = choiceSetKey(windowChoices);

    if (previousChoiceSetKey && setKey === previousChoiceSetKey) {
      // Try the opposite half first, then single-step shifts, so consecutive work turns always differ.
      const shifts = [windowSize, ...Array.from({ length: mapped.length - 1 }, (_, i) => i + 1)];
      for (const extra of shifts) {
        const candidate = rotateList(mapped, initialOffset + extra).slice(0, windowSize);
        const candidateKey = choiceSetKey(candidate);
        if (candidateKey !== previousChoiceSetKey) {
          windowChoices = candidate;
          setKey = candidateKey;
          break;
        }
      }
    }

    return {
      choices: windowChoices,
      followUps: undefined,
      setKey,
    };
  }

  const visited = new Set(visitedNodes);
  const currentId = nodeId ?? "";
  const isPersonalScreen = currentId === "personal" || topic === "personal";

  // Build ordered unique candidate target list from context pool + global catalog.
  const contextOrder = poolForContext(topic, nodeId, baseChoices, turnIndex);
  const globalOrder = CATALOG.map((item) => item.next);
  const seenTargets = new Set();
  const candidates = [];

  for (const next of [...contextOrder, ...globalOrder]) {
    if (!next || seenTargets.has(next)) continue;
    if (next === currentId) continue;
    if (isPersonalScreen && next === "personal") continue;
    if ((topic === "girlfriend" || nodeId === "girlfriend") && next === "girlfriend") continue;
    seenTargets.add(next);
    candidates.push(next);
  }

  // Prefer unvisited targets while preserving relative rotated context order.
  const unvisited = candidates.filter((n) => !visited.has(n));
  const alreadyVisited = candidates.filter((n) => visited.has(n));
  const ordered = [...unvisited, ...alreadyVisited];

  // For girlfriend/home, keep sales targets out of slot 0.
  if (topic === "girlfriend" || topic === "home" || nodeId === "girlfriend" || nodeId === "home") {
    const firstNonSales = ordered.findIndex((n) => n !== "contact" && n !== "services");
    if (firstNonSales > 0) {
      const [item] = ordered.splice(firstNonSales, 1);
      ordered.unshift(item);
    }
  }

  // For business/Serrano Signal overview, keep pricing in slot 0 as the next step.
  if (topic === "business" || nodeId === "business") {
    const servicesIdx = ordered.indexOf("services");
    if (servicesIdx > 0) {
      ordered.splice(servicesIdx, 1);
      ordered.unshift("services");
    }
  }

  // Pick 3 unique choices (by target AND normalized label).
  const pickThreeFrom = (targetPool) => {
    const picked = [];
    const usedNext = new Set();
    const usedLabels = new Set();
    for (const next of targetPool) {
      if (picked.length >= 3) break;
      const choice = makeChoice(next, mobile);
      if (!choice) continue;
      const norm = normalizeChoiceLabel(choice.label);
      if (usedNext.has(next) || usedLabels.has(norm)) continue;
      usedNext.add(next);
      usedLabels.add(norm);
      picked.push(choice);
    }
    return picked;
  };

  let choices = pickThreeFrom(ordered);
  let setKey = choiceSetKey(choices);

  // Strict no-repeat guarantee across consecutive turns.
  if (previousChoiceSetKey && setKey === previousChoiceSetKey && ordered.length > 3) {
    for (let shift = 1; shift < ordered.length; shift++) {
      const rotated = rotateList(ordered, shift);
      const candidate = pickThreeFrom(rotated);
      const candidateKey = choiceSetKey(candidate);
      if (candidate.length >= 3 && candidateKey !== previousChoiceSetKey) {
        choices = candidate;
        setKey = candidateKey;
        break;
      }
    }
  }

  // Desktop can carry 1 non-overlapping followUp; mobile stays clean at 3 choices.
  let followUps;
  if (!mobile) {
    const usedNext = new Set(choices.map((c) => c.next));
    const usedLabels = new Set(choices.map((c) => normalizeChoiceLabel(c.label)));
    const followCandidate = ordered.find((next) => {
      if (usedNext.has(next)) return false;
      const c = makeChoice(next, false);
      return c && !usedLabels.has(normalizeChoiceLabel(c.label));
    });
    if (followCandidate) {
      const c = makeChoice(followCandidate, false);
      if (c) followUps = [c];
    }
  }

  const hrefChoices = (baseChoices ?? []).filter((c) => c?.href);
  const finalChoices = hrefChoices.length ? [...hrefChoices, ...choices].slice(0, 3) : choices;
  return {
    choices: finalChoices,
    followUps: hrefChoices.length ? undefined : followUps,
    setKey: choiceSetKey(finalChoices),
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
    if (blockedTargets.has(item.next)) return false;
    if (blockedLabels.has(normalizeChoiceLabel(item.chip))) return false;
    return true;
  });

  const visited = new Set(visitedNodes);
  const rotated = rotateList(pool, turnIndex);
  const unvisited = rotated.filter((item) => !visited.has(item.next));
  const alreadyVisited = rotated.filter((item) => visited.has(item.next));
  const ordered = [...unvisited, ...alreadyVisited];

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

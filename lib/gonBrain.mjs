// Gon retrieval brain. Zero cost, zero network, zero dependencies.
// Hand-rolled BM25 over a corpus derived from the site's own content
// sources (see lib/gonCorpus.ts), with synonym expansion, stemming-lite,
// Damerau-Levenshtein typo tolerance on key terms, multi-intent facet
// detection, entity boosts, and follow-up context that pivots cleanly.
// Plain .mjs so node:test can import it directly; types live in gonBrain.d.ts.

const STOP = new Set(
  "a an the is are was were do does did can could would should i you he she it we they me him her us them my your his its our their what which who whom when where why how and or but if then than so as at by for from in into of on to with about tell show give get got have has had be been being this that these those there here any some no not only also just called".split(" "),
);

const SYNONYMS = {
  price: ["pricing", "cost", "rate", "charge", "fee", "budget", "quote", "much"],
  pricing: ["price", "cost", "rate"],
  cost: ["price", "pricing"],
  rate: ["price", "pricing", "cost"],
  budget: ["price", "pricing", "cost"],
  charge: ["price", "pricing", "cost"],
  quote: ["price", "pricing"],
  timeline: ["long", "turnaround", "duration", "fast", "weeks", "days", "schedule"],
  long: ["timeline", "duration", "turnaround"],
  turnaround: ["timeline", "days", "weeks"],
  book: ["calendly", "schedule", "call", "appointment"],
  calendly: ["book", "call", "schedule", "30"],
  schedule: ["book", "calendly", "call"],
  email: ["mail", "write", "contact"],
  mail: ["email", "contact"],
  contact: ["email", "brief", "message", "reach"],
  brief: ["contact", "message", "project"],
  hire: ["services", "sprint", "freelance", "work"],
  website: ["site", "landing", "page", "web"],
  site: ["website", "landing", "page"],
  redesign: ["website", "design", "refresh"],
  private: ["privacy", "data", "sample"],
  privacy: ["private", "data", "wage", "share"],
  results: ["metrics", "impact", "numbers", "drives"],
  metrics: ["results", "impact"],
  school: ["coursework", "degree", "academic", "education"],
  coursework: ["academic", "school", "degree", "ga4", "mixpanel", "seo"],
  degree: ["coursework", "education", "marketing", "2027"],
  marketing: ["coursework", "ga4", "mixpanel", "seo", "analytics"],
  analytics: ["ga4", "mixpanel", "coursework", "marketing"],
  job: ["experience", "career", "resume", "work", "tesla", "advisor"],
  career: ["experience", "resume", "job"],
  experience: ["resume", "career", "job"],
  skills: ["stack", "tools", "figma", "next", "react", "typescript"],
  stack: ["skills", "tools", "figma", "react"],
  pay: ["payment", "upfront", "invoice", "deposit", "stripe"],
  payment: ["pay", "upfront", "invoice", "stripe", "50"],
  stripe: ["payment", "invoice", "upfront"],
  deposit: ["payment", "upfront", "50"],
  invoice: ["payment", "stripe"],
  credit: ["upgrade", "discovery", "design"],
  revision: ["revisions", "changes", "fix", "support"],
  revisions: ["revision", "changes", "bug", "support"],
  warranty: ["bug", "fix", "support", "14"],
  available: ["availability", "calls", "async", "reply"],
  availability: ["available", "calls", "async", "reply", "hours"],
  founding: ["first", "offer", "discount", "discovery"],
  teardown: ["sample", "audit", "example", "deliverable"],
  audit: ["teardown", "sample", "discovery"],
  process: ["approach", "steps", "start", "discovery", "sprint"],
  approach: ["process", "steps", "discovery"],
  steps: ["process", "approach", "start"],
  dashboard: ["virtual", "office", "ops"],
  booking: ["demo", "drive", "whiteboard", "schedule"],
  whiteboard: ["demo", "drive", "booking"],
  focus: ["locked", "offline", "today", "proof"],
  wage: ["pay", "hours", "realcost", "share"],
  hourly: ["wage", "realcost", "hours"],
  essay: ["anxiety", "deepfake", "media"],
  deepfake: ["anxiety", "essay", "synthetic", "media"],
  spec: ["concept", "demos", "salon", "cleaning", "detailing"],
  concept: ["spec", "demos"],
  salon: ["hair", "winter", "garden", "concept"],
  cleaning: ["maid", "house", "quote", "concept"],
  detailing: ["mobile", "lam", "car", "concept"],
  pet: ["pets", "dog", "cat", "cats", "penny", "pixel", "spock"],
  pets: ["pet", "dog", "cat", "cats", "penny", "pixel", "spock"],
  dog: ["pet", "pets", "penny"],
  cat: ["cats", "pet", "pets", "pixel", "spock"],
  cats: ["cat", "pet", "pets", "pixel", "spock"],
  penny: ["dog", "pet", "pets"],
  pixel: ["cat", "cats", "pet", "pets", "spock"],
  spock: ["cat", "cats", "pet", "pets", "pixel"],
  anime: ["jujutsu", "hunter", "punch", "geass", "shows", "watch"],
  hxh: ["hunter", "anime", "gon"],
  jjk: ["jujutsu", "kaisen", "anime"],
  opm: ["punch", "anime"],
  team: ["teams", "sports", "lakers", "49ers", "niners", "paper", "rex"],
  teams: ["team", "sports", "lakers", "49ers", "niners", "paper", "rex"],
  sports: ["teams", "lakers", "49ers", "paper", "rex"],
  niners: ["49ers", "teams", "sports"],
  prx: ["paper", "rex", "teams", "esports"],
  game: ["games", "gaming", "valorant", "rivals", "csgo", "cs"],
  games: ["game", "gaming", "valorant", "rivals", "csgo", "cs"],
  gaming: ["games", "valorant", "rivals", "csgo"],
  val: ["valorant", "games", "gaming"],
  csgo: ["cs", "games", "gaming"],
  food: ["eat", "dish", "meal", "snack", "cuisine"],
  eat: ["food", "dish", "meal"],
  cuisine: ["food", "filipino"],
  born: ["birthplace", "origin", "from", "hometown", "philippines"],
  birthplace: ["born", "origin", "hometown", "from", "philippines"],
  hometown: ["born", "birthplace", "origin", "from", "philippines"],
  philippines: ["born", "birthplace", "filipino", "origin"],
  place: ["hawaii", "home", "belonged", "favorite"],
  hawaii: ["place", "belonged", "favorite", "home"],
  belonged: ["hawaii", "place", "favorite"],
  girlfriend: ["partner", "home", "lee", "vista", "orlando"],
  partner: ["girlfriend", "home", "lee", "vista"],
  live: ["lives", "home", "lee", "vista", "orlando"],
  lives: ["live", "home", "lee", "vista", "orlando"],
  hobbies: ["hobby", "free", "fun", "outside", "music", "games", "anime"],
  tesla: ["advisor", "day", "job"],
  advisor: ["tesla", "day", "job"],
  minimalist: ["minimal", "taste", "aesthetic", "style"],
  taste: ["minimalist", "aesthetic", "music"],
  joke: ["funny", "laugh", "humor"],
  funny: ["joke", "laugh", "humor"],
  hello: ["hey", "hi", "yo", "morning", "evening"],
  hey: ["hello", "hi", "yo"],
  hi: ["hello", "hey", "yo"],
  music: ["songs", "playlist", "decades", "tracks", "spotify"],
  playlist: ["music", "songs", "tracks", "spotify"],
  spotify: ["music", "playlist", "songs"],
  song: ["music", "playlist", "tracks"],
  songs: ["music", "playlist", "tracks"],
  marias: ["music", "playlist", "tracks"],
  keshi: ["music", "playlist", "tracks"],
};

// Facets are the multi-intent axes. A question hitting two or more gets
// one chunk per facet instead of a single scripted answer.
export const FACETS = {
  price: ["price", "pricing", "cost", "rate", "charge", "fee", "budget", "quote", "much", "founding"],
  timeline: ["timeline", "long", "turnaround", "duration", "fast", "when", "weeks", "days", "ready", "ship", "done"],
  payment: ["pay", "payment", "upfront", "invoice", "deposit", "installment", "stripe", "credit"],
  revisions: ["revision", "revisions", "changes", "bug", "fix", "support", "warranty"],
  availability: ["available", "availability", "calls", "async", "reply", "hours", "response"],
  contact: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call"],
  privacy: ["private", "privacy", "data", "sample", "wage", "share", "account", "offline"],
  metrics: ["results", "metrics", "impact", "numbers", "drives", "advisors", "double"],
  pets: ["pet", "pets", "dog", "cat", "cats", "penny", "pixel", "spock"],
  anime: ["anime", "jujutsu", "hunter", "punch", "geass", "hxh", "jjk", "opm"],
  teams: ["team", "teams", "sports", "lakers", "49ers", "niners", "paper", "rex", "prx", "esports"],
  games: ["games", "gaming", "valorant", "rivals", "csgo", "val"],
  food: ["food", "eat", "dish", "meal", "snack", "cuisine"],
  origin: ["born", "birthplace", "hometown", "philippines", "filipino", "california", "hawaii", "belonged"],
  home: ["girlfriend", "partner", "vista", "lives", "live"],
  hobbies: ["hobbies", "hobby", "minimalist", "music", "playlist", "spotify", "tesla", "advisor"],
  smalltalk: ["joke", "funny", "hello", "hey", "hi"],
};

// Common unrelated English words that must never typo-snap into a portfolio
// keyword (for example, "stock" has distance 1 from "spock").
const COMMON_NON_TYPO = new Set([
  "stock", "stocks", "france", "paris", "tokyo", "london", "weather", "capital",
  "recipe", "recipes", "cookie", "cookies", "bread", "pizza", "pasta", "movie",
  "movies", "series", "world", "bitcoin", "crypto", "hotel", "flight", "flights",
  "physics", "history", "coffee", "guitar", "piano", "soccer", "baseball",
  "hockey", "apple", "google", "amazon", "tesla", "trump", "biden", "president",
  "election", "score", "scores", "winner", "won", "night", "today", "tomorrow",
  "china", "japan", "spain", "italy", "texas", "york", "chicago", "boston",
  "album", "actor", "singer", "shirt", "shoes", "watch", "clock", "phone",
  "water", "house", "money", "banks", "market", "trade", "taxes", "health",
  "doctor", "sleep", "dream", "party", "beach", "mountain", "river", "ocean",
]);

export function stem(word) {
  let w = word.toLowerCase();
  if (w === "called") return w;
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

function normalizeText(text) {
  return (text ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/hawai'i/g, "hawaii")
    .replace(/favourite/g, "favorite")
    .replace(/cs:go/g, "csgo")
    .replace(/a\/b/g, "ab")
    .replace(/'s\b/g, "");
}

export function tokenize(text) {
  const normalized = normalizeText(text);
  return (normalized.match(/[a-z0-9$][a-z0-9$,.]*/g) ?? [])
    .map((t) => t.replace(/[,.]+$/, ""))
    .filter((t) => t && !STOP.has(t));
}

// Damerau-Levenshtein distance (adjacent transposition counts as 1 edit).
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}

const KEY_TERMS = [
  ...new Set([
    ...Object.keys(SYNONYMS),
    ...Object.values(FACETS).flat(),
    "discovery", "design", "launch", "serrano", "signal", "virtual", "office",
    "realcost", "locked", "coursework", "resume", "demo", "drive", "founding",
    "calendly", "brief", "sprint", "sprints", "portfolio", "projects",
    "valorant", "lakers", "niners", "jujutsu", "hunter", "penny", "pixel", "spock",
    "birthplace", "girlfriend", "minimalist", "filipino", "philippines", "california",
    "favorite", "anime", "hobbies", "tesla", "advisor", "cats", "pets", "teams",
    "games", "food", "joke", "hello", "concept", "detailing", "salon", "cleaning",
    "hawaii", "teardown", "audit", "whiteboard", "mixpanel", "analytics",
    "marketing", "music", "playlist", "spotify", "marias", "keshi", "credit",
    "stripe", "process", "approach", "orlando", "vista", "belonged", "availability",
    "revisions", "timeline", "deepfake", "anxiety", "certifications", "cybersecurity",
  ]),
];

/** Expand query tokens: stemming, synonyms (half weight), typo fixes. */
export function expandQuery(raw) {
  const tokens = tokenize(raw);
  const weighted = new Map();
  const corrections = [];
  const add = (term, weight) => {
    const key = stem(term);
    weighted.set(key, Math.max(weighted.get(key) ?? 0, weight));
  };
  for (const token of tokens) {
    add(token, 1);
    for (const syn of SYNONYMS[token] ?? SYNONYMS[stem(token)] ?? []) add(syn, 0.5);
    // Typo tolerance: unknown longer tokens snap to a close key term.
    // Guard against common unrelated words matching proper nouns (stock -> spock).
    if (
      token.length >= 5 &&
      !COMMON_NON_TYPO.has(token) &&
      !KEY_TERMS.includes(token) &&
      !KEY_TERMS.includes(stem(token))
    ) {
      let best = null;
      let bestDist = 3;
      for (const term of KEY_TERMS) {
        if (Math.abs(token.length - term.length) > 2) continue;
        // Shorter words (5-6 chars) must share the first letter and stay within 1 edit.
        if (token.length <= 6 && term[0] !== token[0]) continue;
        const maxAllowed = token.length <= 6 ? 1 : 2;
        const d = editDistance(token, term);
        if (d <= maxAllowed && d < bestDist) {
          bestDist = d;
          best = term;
        }
      }
      if (best) {
        corrections.push({ from: token, to: best });
        add(best, 0.9);
        for (const syn of SYNONYMS[best] ?? []) add(syn, 0.45);
      }
    }
  }
  return { tokens, weighted, corrections };
}

const EXPLICIT_SCHEDULING_OR_CONTACT_RE =
  /\b(book|calendly|schedule|appointment|30[- ]?min|talk live|email|e-mail|brief|contact|message|available|availability|office hours|response time|async|reply)\b/i;

export function detectFacets(raw) {
  const { weighted } = expandQuery(raw);
  const hits = [];
  for (const [facet, words] of Object.entries(FACETS)) {
    if (words.some((w) => (weighted.get(stem(w)) ?? 0) >= 0.9)) hits.push(facet);
  }
  // Keep pet naming questions ("what do you call his pets?", "what are his pets called?")
  // from triggering phone-call scheduling or contact facets unless scheduling/contact is explicit.
  if (hits.includes("pets") && !EXPLICIT_SCHEDULING_OR_CONTACT_RE.test(raw ?? "")) {
    return hits.filter((f) => f !== "contact" && f !== "availability");
  }
  return hits;
}

function chunkTerms(chunk) {
  const counts = new Map();
  const add = (text, weight) => {
    for (const token of tokenize(text ?? "")) {
      const key = stem(token);
      counts.set(key, (counts.get(key) ?? 0) + weight);
    }
  };
  add(chunk.title, 3);
  add((chunk.keywords ?? []).join(" "), 2);
  add(chunk.text, 1);
  return counts;
}

const indexCache = new WeakMap();
function buildIndex(chunks) {
  let index = indexCache.get(chunks);
  if (index) return index;
  const docs = chunks.map((chunk) => {
    const terms = chunkTerms(chunk);
    const length = [...terms.values()].reduce((a, b) => a + b, 0);
    return { chunk, terms, length };
  });
  const df = new Map();
  for (const doc of docs) for (const term of doc.terms.keys()) df.set(term, (df.get(term) ?? 0) + 1);
  const avgLength = docs.reduce((a, d) => a + d.length, 0) / Math.max(1, docs.length);
  index = { docs, df, avgLength };
  indexCache.set(chunks, index);
  return index;
}

const FOLLOW_UP = /\b(that|it|this|those|them|same|instead)\b/i;
const WHAT_ABOUT = /what about|how about|and the|and his|and for|what else/i;

/**
 * BM25 rank chunks for a weighted query. Returns [{chunk, score}] desc.
 * Supports optional boost options without bypassing retrieval.
 */
export function rankChunks(raw, chunks, contextTopic, options = {}) {
  const { weighted: queryWeighted } = expandQuery(raw);
  const weighted = new Map(queryWeighted);
  const boostTopics = new Set(options.boostTopics ?? []);
  const boostIds = new Set(options.boostIds ?? []);
  if (contextTopic) {
    for (const token of tokenize(contextTopic)) {
      const key = stem(token);
      weighted.set(key, Math.max(weighted.get(key) ?? 0, 0.8));
    }
  }
  const { docs, df, avgLength } = buildIndex(chunks);
  const n = docs.length;
  const k1 = 1.4;
  const b = 0.65;
  const scored = docs.map((doc) => {
    let score = 0;
    let matchedCount = 0;
    let queryMatchedCount = 0;
    let hasStrongMatch = false;
    const titleKwText = `${doc.chunk.title ?? ""} ${(doc.chunk.keywords ?? []).join(" ")}`;
    const titleKwSet = new Set(tokenize(titleKwText).map(stem));
    for (const [term, weight] of weighted) {
      const tf = doc.terms.get(term);
      if (!tf) continue;
      matchedCount++;
      if (queryWeighted.has(term)) queryMatchedCount++;
      if (titleKwSet.has(term)) hasStrongMatch = true;
      const idf = Math.log(1 + (n - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5));
      score += weight * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.length) / avgLength)));
    }
    if (contextTopic && doc.chunk.topic === contextTopic) score *= 1.35;
    if (boostTopics.has(doc.chunk.topic) && score > 0) {
      score *= 1.28;
      hasStrongMatch = true;
    }
    const hasExplicitIdBoost = boostIds.has(doc.chunk.id);
    if (hasExplicitIdBoost) {
      score = Math.max(score, 1.5) * 1.65;
      hasStrongMatch = true;
    }
    return { chunk: doc.chunk, score, matchedCount, queryMatchedCount, hasStrongMatch, hasExplicitIdBoost };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
}

/**
 * Answer a free-text question from the corpus.
 * context: { topic, boostTopics, boostIds } for follow-ups and entities.
 * Returns { unknown, text, chunks, topic, facets, corrections, closest }.
 * Text is composed only from retrieved chunk text, never generated.
 */
export function answerQuery(raw, chunks, context = {}) {
  const query = raw.trim();
  const facets = detectFacets(query);
  const { corrections } = expandQuery(query);
  const boostTopics = context.boostTopics ?? [];
  const boostIds = context.boostIds ?? [];

  // Determine whether the visitor is actually pivoting to a different topic.
  // If they name explicit new facets/entities that do not overlap with the
  // prior topic, drop the prior topic boost so pivots ("and his teams?")
  // resolve cleanly instead of getting dragged back to the previous topic.
  const hasExplicitPivot =
    Boolean(context.topic) &&
    !FOLLOW_UP.test(query) &&
    (boostTopics.some((t) => t !== context.topic) ||
      facets.some((facet) => {
        const ctxNorm = context.topic.toLowerCase();
        if (ctxNorm.includes(facet)) return false;
        if (ctxNorm.startsWith("sprint-") && (facet === "price" || facet === "timeline" || facet === "payment")) {
          return false;
        }
        if (ctxNorm === "services" && ["price", "timeline", "payment", "revisions", "availability"].includes(facet)) {
          return false;
        }
        return true;
      }));

  // Also detect direct entity pivot in "what about Discovery?" style queries.
  const directRanking = rankChunks(query, chunks, undefined, { boostTopics, boostIds });
  const directTop = directRanking[0];
  const strongDirectPivot =
    Boolean(context.topic) &&
    Boolean(directTop) &&
    directTop.chunk.topic !== context.topic &&
    directTop.score >= 3.2 &&
    !FOLLOW_UP.test(query);

  const isFollowUp =
    Boolean(context.topic) &&
    !hasExplicitPivot &&
    !strongDirectPivot &&
    (FOLLOW_UP.test(query) || WHAT_ABOUT.test(query) || tokenize(query).length <= 4);

  const ranked = isFollowUp
    ? rankChunks(query, chunks, context.topic, { boostTopics, boostIds })
    : directRanking;
  const top = ranked[0];

  // Unknown: nothing retrieved, only a whisper of a match, contextTopic
  // matched with zero actual query tokens (prevents nonsense hijacking by
  // the previous turn), or a single weak incidental body-word hit inside a
  // multi-word off-topic question.
  const noQueryTokenHit =
    tokenize(query).length > 0 &&
    Boolean(top) &&
    top.queryMatchedCount === 0 &&
    !top.hasExplicitIdBoost;
  const isWeakIncidental =
    Boolean(top) &&
    !isFollowUp &&
    facets.length === 0 &&
    !top.hasStrongMatch &&
    top.matchedCount <= 1 &&
    tokenize(query).length >= 3;
  if (!top || top.score < 1.2 || noQueryTokenHit || isWeakIncidental) {
    const closest = noQueryTokenHit ? [] : ranked.slice(0, 3).map((r) => r.chunk.title);
    return {
      unknown: true,
      text:
        "I answer from Marco's portfolio only, and I do not have that one. " +
        (closest.length
          ? `Closest topics I can cover: ${closest.join(", ")}. `
          : "Ask about Serrano Signal pricing, the shipped work, the resume, or the coursework. ") +
        "For anything else, send Marco a brief and he will answer directly.",
      chunks: [],
      topic: context.topic,
      facets,
      corrections,
      closest,
    };
  }

  // Focused specific intent (platform, overflow, start...): answer from
  // that chunk alone so broad facets like contact cannot hijack it.
  if (Array.isArray(context.focusIds) && context.focusIds.length) {
    const focused = context.focusIds.map((id) => chunks.find((c) => c.id === id)).filter(Boolean);
    if (focused.length) {
      return { unknown: false, text: focused.map((c) => c.text).join(" "), chunks: focused, topic: focused[0].topic, facets, corrections, closest: [] };
    }
  }
  // Multi-intent: one best chunk per facet, then fill with top overall.
  const picked = [];
  const seen = new Set();
  const pick = (entry) => {
    if (entry && !seen.has(entry.chunk.id)) {
      seen.add(entry.chunk.id);
      picked.push(entry.chunk);
    }
  };
  if (facets.length >= 2) {
    for (const facet of facets) {
      pick(ranked.find((r) => (r.chunk.facets ?? []).includes(facet)));
    }
  }
  for (const entry of ranked) {
    if (picked.length >= (facets.length >= 2 ? Math.min(facets.length, 3) : 2)) break;
    // Self-contained overview chunks answer single-intent queries on their own
    // so they never double-list projects or leak pricing into business replies.
    if (picked.length === 1 && facets.length <= 1 && picked[0].standalone) break;
    // Second chunk only if it is a strong, same-or-related match.
    if (picked.length === 1 && entry.score < top.score * 0.55) break;
    // Keep explicit single-intent entity boosts focused on their own topic.
    if (
      picked.length === 1 &&
      top.hasExplicitIdBoost &&
      facets.length <= 1 &&
      entry.chunk.topic !== top.chunk.topic
    ) {
      continue;
    }
    pick(entry);
  }

  // Compose from chunk text only, dropping repeated sentences so
  // overlapping chunks do not stutter.
  const seenSentences = new Set();
  const sentences = [];
  for (const chunk of picked) {
    for (const sentence of chunk.text.trim().split(/(?<=\.)\s+/)) {
      const key = sentence.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (key && !seenSentences.has(key)) {
        seenSentences.add(key);
        sentences.push(sentence.trim());
      }
    }
  }
  const text = sentences.join(" ");
  return {
    unknown: false,
    text,
    chunks: picked,
    topic: picked[0].topic,
    facets,
    corrections,
    closest: [],
  };
}

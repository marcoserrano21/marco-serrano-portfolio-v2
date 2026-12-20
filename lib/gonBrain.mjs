// Gon retrieval brain. Zero cost, zero network, zero dependencies.
// Hand-rolled BM25 over a corpus derived from the site's own content
// sources (see lib/gonCorpus.ts), with synonym expansion, stemming-lite,
// typo tolerance on key terms, multi-intent facet detection, and
// follow-up context. Plain .mjs so node:test can import it directly;
// types live in gonBrain.d.ts.

const STOP = new Set(
  "a an the is are was were do does did can could would should i you he she it we they me him her us them my your his its our their what which who whom when where why how and or but if then than so as at by for from in into of on to with about tell show give get got have has had be been being this that these those there here any some no not only also just".split(" "),
);

const SYNONYMS = {
  price: ["pricing", "cost", "rate", "charge", "fee", "budget", "quote", "much"],
  pricing: ["price", "cost", "rate"],
  cost: ["price", "pricing"],
  timeline: ["long", "turnaround", "duration", "fast", "weeks", "days", "schedule"],
  long: ["timeline", "duration"],
  book: ["calendly", "schedule", "call", "appointment"],
  email: ["mail", "write", "contact"],
  contact: ["email", "brief", "message", "reach"],
  hire: ["services", "sprint", "freelance", "work"],
  website: ["site", "landing", "page", "web"],
  redesign: ["website", "design", "refresh"],
  private: ["privacy", "data", "sample"],
  privacy: ["private", "data", "wage", "share"],
  results: ["metrics", "impact", "numbers", "drives"],
  metrics: ["results", "impact"],
  school: ["coursework", "degree", "academic", "education"],
  job: ["experience", "career", "resume", "work", "tesla", "advisor"],
  skills: ["stack", "tools", "figma", "next", "react", "typescript"],
  pay: ["payment", "upfront", "invoice", "deposit"],
  payment: ["pay", "upfront", "invoice"],
  revision: ["revisions", "changes", "fix", "support"],
  available: ["availability", "calls", "async", "reply"],
  founding: ["first", "offer", "discount"],
  dashboard: ["virtual", "office", "ops"],
  booking: ["demo", "drive", "whiteboard", "schedule"],
  focus: ["locked", "offline", "today", "proof"],
  wage: ["pay", "hours", "realcost", "share"],
  essay: ["anxiety", "deepfake", "media"],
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
  team: ["teams", "sports", "lakers", "49ers", "niners", "paper", "rex"],
  teams: ["team", "sports", "lakers", "49ers", "niners", "paper", "rex"],
  sports: ["teams", "lakers", "49ers", "paper", "rex"],
  game: ["games", "gaming", "valorant", "rivals", "csgo", "cs"],
  games: ["game", "gaming", "valorant", "rivals", "csgo", "cs"],
  gaming: ["games", "valorant", "rivals", "csgo"],
  food: ["eat", "dish", "meal", "snack", "cuisine"],
  eat: ["food", "dish", "meal"],
  born: ["birthplace", "origin", "from", "hometown"],
  birthplace: ["born", "origin", "hometown", "from"],
  hometown: ["born", "birthplace", "origin", "from"],
  girlfriend: ["partner", "home", "lee", "vista", "orlando"],
  partner: ["girlfriend", "home", "lee", "vista"],
  hobbies: ["hobby", "free", "fun", "outside", "music", "games", "anime"],
  tesla: ["advisor", "day", "job"],
  minimalist: ["minimal", "taste", "aesthetic", "style"],
  joke: ["funny", "laugh", "humor"],
  funny: ["joke", "laugh", "humor"],
  hello: ["hey", "hi", "yo", "morning", "evening"],
  hey: ["hello", "hi", "yo"],
  music: ["songs", "playlist", "decades", "tracks"],
};

// Facets are the multi-intent axes. A question hitting two or more gets
// one chunk per facet instead of a single scripted answer.
export const FACETS = {
  price: ["price", "pricing", "cost", "rate", "charge", "fee", "budget", "quote", "much", "founding"],
  timeline: ["timeline", "long", "turnaround", "duration", "fast", "when", "weeks", "days", "ready", "ship", "done"],
  payment: ["pay", "payment", "upfront", "invoice", "deposit", "installment"],
  revisions: ["revision", "revisions", "changes", "bug", "fix", "support", "warranty"],
  availability: ["available", "availability", "calls", "async", "reply", "hours", "response"],
  contact: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call"],
  privacy: ["private", "privacy", "data", "sample", "wage", "share", "account", "offline"],
  metrics: ["results", "metrics", "impact", "numbers", "drives", "advisors", "double"],
  pets: ["pet", "pets", "dog", "cat", "cats", "penny", "pixel", "spock"],
  anime: ["anime", "jujutsu", "hunter", "punch", "geass"],
  teams: ["team", "teams", "sports", "lakers", "49ers", "niners", "paper", "rex"],
  games: ["games", "gaming", "valorant", "rivals", "csgo"],
  food: ["food", "eat", "dish", "meal", "snack"],
  origin: ["born", "birthplace", "hometown", "filipino", "california"],
  home: ["girlfriend", "partner", "vista"],
  hobbies: ["hobbies", "hobby", "minimalist", "music", "tesla"],
  smalltalk: ["joke", "funny", "hello", "hey"],
};

export function stem(word) {
  let w = word.toLowerCase();
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

export function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9$][a-z0-9$,.]*/g) ?? [])
    .map((t) => t.replace(/[,.]+$/, ""))
    .filter((t) => t && !STOP.has(t));
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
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
    "birthplace", "girlfriend", "minimalist", "filipino", "california", "favorite",
    "anime", "hobbies", "tesla", "advisor", "cats", "pets", "teams", "games",
    "food", "joke", "hello", "concept", "detailing", "salon", "cleaning",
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
    if (token.length >= 5 && !KEY_TERMS.includes(token) && !KEY_TERMS.includes(stem(token))) {
      let best = null;
      let bestDist = 3;
      for (const term of KEY_TERMS) {
        const d = editDistance(token, term);
        if (d < bestDist) { bestDist = d; best = term; }
      }
      if (best && bestDist <= 2) {
        corrections.push({ from: token, to: best });
        add(best, 0.9);
        for (const syn of SYNONYMS[best] ?? []) add(syn, 0.45);
      }
    }
  }
  return { tokens, weighted, corrections };
}

export function detectFacets(raw) {
  const { weighted } = expandQuery(raw);
  const hits = [];
  for (const [facet, words] of Object.entries(FACETS)) {
    if (words.some((w) => (weighted.get(stem(w)) ?? 0) >= 0.9)) hits.push(facet);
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

/** BM25 rank chunks for a weighted query. Returns [{chunk, score}] desc. */
export function rankChunks(raw, chunks, contextTopic) {
  const { weighted } = expandQuery(raw);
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
    for (const [term, weight] of weighted) {
      const tf = doc.terms.get(term);
      if (!tf) continue;
      const idf = Math.log(1 + (n - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5));
      score += weight * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.length) / avgLength)));
    }
    if (contextTopic && doc.chunk.topic === contextTopic) score *= 1.35;
    return { chunk: doc.chunk, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
}

const FOLLOW_UP = /\b(that|it|this|those|them|same|instead)\b/i;
const WHAT_ABOUT = /what about|how about|and the|and his|and for|what else/i;

/**
 * Answer a free-text question from the corpus.
 * context: { topic } from the previous answer, for follow-ups.
 * Returns { unknown, text, chunks, topic, facets, corrections, closest }.
 * Text is composed only from retrieved chunk text, never generated.
 */
export function answerQuery(raw, chunks, context = {}) {
  const query = raw.trim();
  const facets = detectFacets(query);
  const { corrections } = expandQuery(query);
  const isFollowUp =
    Boolean(context.topic) &&
    (FOLLOW_UP.test(query) || WHAT_ABOUT.test(query) || tokenize(query).length <= 4);
  const ranked = rankChunks(query, chunks, isFollowUp ? context.topic : undefined);
  const top = ranked[0];

  // Unknown: nothing retrieved, or only a whisper of a match.
  if (!top || top.score < 1.2) {
    const closest = ranked.slice(0, 3).map((r) => r.chunk.title);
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
    // Second chunk only if it is a strong, same-or-related match.
    if (picked.length === 1 && entry.score < top.score * 0.55) break;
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

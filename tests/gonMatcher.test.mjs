// Checks on the dynamic Gon matcher architecture (lib/gonMatcher.ts,
// lib/gonCompose.mjs, and lib/gonCorpus.ts).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { extractQuerySignals } from "../lib/gonCompose.mjs";

const root = new URL("..", import.meta.url).pathname;
const matcher = readFileSync(join(root, "lib/gonMatcher.ts"), "utf8");
const compose = readFileSync(join(root, "lib/gonCompose.mjs"), "utf8");
const corpus = readFileSync(join(root, "lib/gonCorpus.ts"), "utf8");

test("matcher exports matchGonQuery(raw, contextTopic) and routes through BM25 composer", () => {
  assert.match(matcher, /export function matchGonQuery\(raw:\s*string,\s*contextTopic\?:\s*string\):\s*GonAnswer/);
  assert.match(matcher, /composeGonAnswer\(text,\s*gonCorpus,\s*contextTopic\)/);
  assert.ok(!/const rules:\s*Rule\[\]/.test(matcher), "old regex-first rule table must be removed");
});

test("pricing prompts boost pricing retrieval without legacy path names", () => {
  for (const q of ["price", "pricing", "how much"]) {
    const signals = extractQuerySignals(q);
    assert.ok(signals.boostIds.includes("offer-pricing"), `pricing trigger missing boost for: ${q}`);
  }
  const combined = `${matcher}\n${compose}\n${corpus}`.toLowerCase();
  for (const legacy of ["path a", "path b", "path c", "freelance paths"]) {
    assert.ok(!combined.includes(legacy), `legacy term still in Gon engine: ${legacy}`);
  }
});

test("contact, timeline, and process signals route to retrieval chunks", () => {
  assert.ok(extractQuerySignals("contact").actions.contactForm);
  assert.ok(extractQuerySignals("timeline").boostIds.includes("offer-timeline"));
  assert.ok(extractQuerySignals("how does the process work?").boostIds.includes("offer-process"));
});

test("no stale offer terms in Gon engine copy", () => {
  const combined = `${matcher}\n${compose}\n${corpus}`.toLowerCase();
  for (const stale of ["two revision rounds", "three orlando locations", "three locations", "preview-plus-plan", "funnel leak"]) {
    assert.ok(!combined.includes(stale), `stale term in Gon engine: ${stale}`);
  }
});

test("music intent is present with the restored music player rotation", () => {
  for (const word of ["music", "spotify", "playlist", "song"]) {
    const signals = extractQuerySignals(word);
    assert.ok(signals.boostIds.includes("personal-music"), `music trigger missing for: ${word}`);
  }
  assert.ok(corpus.includes("five-track rotation"), "music corpus chunk must describe the rotation");
});

// Plain Gon + pages gate (Marco Dec 29, 2026).
// Gon: max 3 bubbles, 55 words, hook <= 12, others <= 22, sentences
// <= 18, exactly 3 relevant choices, chains follow the last answer,
// no reset mid-chain. Pages: short H1 and hero sub, price in hero or
// close, no banned jargon, no cringe lines.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { capGonBubbles, composeGonAnswer } from "../lib/gonCompose.mjs";
import { GON_SCRIPTED_CHOICES, pickTurnChoices } from "../lib/gonSuggestions.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");
const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;

const conversation = read("content/conversation.ts");
const gonBlock = conversation.slice(
  conversation.indexOf("export const conversation"),
  conversation.indexOf("export const composerSuggestions"),
);
const pages = {
  orlando: read("app/orlando/page.tsx"),
  proof: read("app/proof/page.tsx"),
  promise: read("app/promise/page.tsx"),
  scorecard: read("app/scorecard/page.tsx"),
};

// Split the conversation record into per-node segments.
function nodeSegments() {
  const parts = gonBlock.split(/\n  (?=(?:"[a-z][a-z-]*"|[a-z]+): (?:\{|projectNode\())/);
  const segments = new Map();
  for (const part of parts) {
    const head = part.match(/^"?([a-z][a-z-]*)"?: (?:\{|projectNode\()/);
    if (head) segments.set(head[1], part);
  }
  return segments;
}

function bubblesOf(segment) {
  const viaText = [...segment.matchAll(/text\("([^"]+)"\)/g)].map((m) => m[1]);
  if (viaText.length) return viaText;
  // projectNode(id, [bubbles], [choices]): first array is the bubbles.
  const array = segment.match(/\[\n([\s\S]*?)\n    \],/);
  if (!array) return [];
  return [...array[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

test("every Gon node: max 3 bubbles, 55 words, hook <= 12, others <= 22, sentences <= 18", () => {
  const segments = nodeSegments();
  assert.ok(segments.size >= 20, `expected 20+ Gon nodes, got ${segments.size}`);
  for (const [id, segment] of segments) {
    const bubbles = bubblesOf(segment);
    assert.ok(bubbles.length >= 1 && bubbles.length <= 3, `${id}: ${bubbles.length} bubbles`);
    const total = bubbles.reduce((sum, b) => sum + words(b), 0);
    assert.ok(total <= 55, `${id}: ${total} words over 55`);
    assert.ok(words(bubbles[0]) <= 12, `${id}: hook ${words(bubbles[0])} words over 12`);
    for (const bubble of bubbles.slice(1)) {
      assert.ok(words(bubble) <= 22, `${id}: bubble ${words(bubble)} words over 22: ${bubble}`);
    }
    for (const bubble of bubbles) {
      for (const sentence of bubble.split(/(?<=[.!?])\s+/)) {
        // Marco-approved hybrid intro sentence (Dec 29, 2026) is exact copy;
        // it is the only sentence allowed past 18 words.
        const approvedIntro =
          sentence ===
          "I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online.";
        assert.ok(approvedIntro || words(sentence) <= 18, `${id}: sentence over 18 words: ${sentence}`);
      }
    }
    const labels = segment.includes("choices: startChoices")
      ? GON_SCRIPTED_CHOICES[id].map((c) => c.label)
      : [...segment.slice(segment.lastIndexOf("choices:") >= 0 ? segment.lastIndexOf("choices:") : segment.lastIndexOf("[\n      { label:")).matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
    assert.equal(labels.length, 3, `${id}: exactly 3 choices, got ${labels.length}`);
    assert.deepEqual(labels, GON_SCRIPTED_CHOICES[id]?.map((c) => c.label), `${id}: choices mirror scripted graph`);
  }
});

test("Gon chains follow the last answer at any depth, never reset", () => {
  const labels = (nodeId, turnIndex = 9) =>
    pickTurnChoices({ nodeId, turnIndex }).choices.map((c) => c.label);
  assert.deepEqual(labels("start", 0), [
    "Who is Marco?",
    "What has Marco built?",
    "How can Marco help my business?",
  ]);
  // Who is Marco chain: deepen, study, work. Then study or projects.
  assert.deepEqual(labels("personal"), [
    "Tell me more about Marco",
    "What is Marco studying?",
    "What has Marco built?",
  ]);
  assert.deepEqual(labels("marco-more"), [
    "What is Marco studying?",
    "Show me his projects",
    "How can Marco help my business?",
  ]);
  assert.deepEqual(labels("studying"), [
    "Show me his projects",
    "See his coursework",
    "How can Marco help my business?",
  ]);
  // Built chain (Marco Dec 30): top 4 list, then More? for the rest.
  assert.deepEqual(labels("work"), [
    "More?",
    "How can Marco help my business?",
    "What does it cost?",
  ]);
  // Help chain: doors first, each door to get/cost/proof, cost to
  // Discovery and guarantee. Marco approved Dec 29, 2026.
  assert.deepEqual(labels("services"), ["Websites", "Marketing", "Analytics and numbers"]);
  for (const door of ["websites", "marketing", "analytics"]) {
    assert.deepEqual(labels(door), ["What do I get first?", "What does it cost?", "Show me proof"]);
  }
  assert.deepEqual(labels("cost"), ["What is Discovery?", "How does the guarantee work?", "Start a brief"]);
  assert.deepEqual(labels("discovery"), ["How does the guarantee work?", "See full prices", "Start a brief"]);
  assert.deepEqual(labels("guarantee"), ["What is Discovery?", "See full prices", "Start a brief"]);
  assert.deepEqual(labels("proof"), ["Demo Drive Hub story", "Concept demos (labeled)", "See proof page"]);
  for (const nodeId of Object.keys(GON_SCRIPTED_CHOICES)) {
    for (const mobile of [true, false]) {
      const picked = pickTurnChoices({ nodeId, turnIndex: 12, mobile });
      assert.equal(picked.choices.length, 3, `${nodeId} mobile=${mobile} exactly 3`);
      assert.equal(picked.followUps, undefined, `${nodeId} no 4th follow-up row`);
      assert.notEqual(picked.reset, true, `${nodeId} never resets`);
    }
  }
  const allGon = gonBlock + read("lib/gonSuggestions.mjs") + read("components/Chat.tsx");
  assert.doesNotMatch(allGon, /Want the tour again/);
});

test("typed answers cap at 3 bubbles and 55 words with no meta openers or closers", () => {
  const long = Array.from({ length: 12 }, (_, i) => `Sentence number ${i} carries several plain words about booking pages and prices for owners.`).join(" ");
  const bubbles = capGonBubbles(long.split(/(?<=[.!?])\s+/));
  assert.ok(bubbles.length <= 3);
  assert.ok(words(bubbles[0]) <= 12);
  assert.ok(bubbles.reduce((sum, b) => sum + words(b), 0) <= 55);

  const corpus = [
    {
      id: "offer-pricing", topic: "services", standalone: true, title: "Pricing",
      text: "Discovery: $400 for the first 3 clients.\n\nThen $600, in 7 to 10 days. Half to start, half on delivery.\n\nDesign $1,500. Launch $900.",
      keywords: ["price", "pricing", "cost"], facets: ["price"], href: "/promise/", hrefLabel: "See full prices",
    },
  ];
  const answer = composeGonAnswer("How much does it cost?", corpus);
  const texts = answer.messages.filter((m) => m.kind === "text").map((m) => m.text);
  assert.ok(texts.length <= 3 && texts.reduce((sum, t) => sum + words(t), 0) <= 55);
  assert.match(texts.join(" "), /\$400/);
  assert.equal(answer.choices.length, 3);

  const compose = read("lib/gonCompose.mjs");
  for (const meta of ["Straight from the offer sheet", "Pulled this straight", "Quick recap", "Pick a chip below", "OPENERS", "CLOSERS"]) {
    assert.ok(!compose.includes(meta), `meta phrasing remains: ${meta}`);
  }
  const unknown = composeGonAnswer("What is the capital of France?", corpus);
  const unknownText = unknown.messages.filter((m) => m.kind === "text").map((m) => m.text).join(" ");
  assert.match(unknownText, /Hmm, I do not know that one yet\. I will not guess\./);
  assert.ok(words(unknownText) <= 55);
  assert.equal(unknown.choices.length, 3);
});

test("banned jargon and cringe lines are gone from Gon and the four pages", () => {
  const banned = [
    "preview-plus-plan", "funnel leak map", "ranked growth moves", "booking friction",
    "generalist", "monthly engine", "hostage clause", "Still reading?",
    "wireframes", "build-ready specs", "source handoff", "How can Serrano Signal help",
  ];
  const sources = {
    gon: gonBlock,
    corpus: read("lib/gonCorpus.ts"),
    compose: read("lib/gonCompose.mjs"),
    suggestions: read("lib/gonSuggestions.mjs"),
    offer: read("content/offer.ts"),
    ...pages,
  };
  for (const [name, source] of Object.entries(sources)) {
    for (const phrase of banned) {
      assert.ok(!source.toLowerCase().includes(phrase.toLowerCase()), `${name} still says "${phrase}"`);
    }
    assert.ok(!source.includes("\u2014"), `${name} contains an em dash`);
    assert.doesNotMatch(source, /full sail/i, `${name} names the school`);
  }
  for (const [name, source] of Object.entries({ gon: gonBlock, ...pages })) {
    assert.doesNotMatch(source, /\bsprints?\b/i, `${name} still says sprint`);
    assert.doesNotMatch(source, /\bflow\b/i, `${name} still says flow`);
    assert.doesNotMatch(source, /lee vista/i, `${name} names the neighborhood`);
    assert.doesNotMatch(source, /\bTesla\b|\bFedEx\b|\bKPMG\b/, `${name} names an employer`);
  }
});

test("pages: H1 <= 7 words, hero sub <= 20 with price, close states price", () => {
  for (const [name, page] of Object.entries(pages)) {
    const h1 = page.match(/<h1 className="op-h1">([\s\S]*?)<\/h1>/)?.[1] ?? "";
    const h1Text = h1.replace(/<[^>]+>/g, " ").replace(/\{" "\}/g, " ").replace(/\s+/g, " ").trim();
    assert.ok(words(h1Text) <= 7, `${name} H1 ${words(h1Text)} words: ${h1Text}`);
    const sub = page.match(/<p className="op-subhead">([\s\S]*?)<\/p>/)?.[1] ?? "";
    const subText = sub.replace(/\{[^}]+\}/g, " $400 ").replace(/\s+/g, " ").trim();
    assert.ok(words(subText) <= 20, `${name} hero sub ${words(subText)} words: ${subText}`);
    assert.match(sub, /founding\.priceLabel/, `${name} hero sub carries founding price`);
    const close = page.slice(page.indexOf("op-close"));
    assert.match(close, /founding\.priceLabel/, `${name} close states price`);
  }
  // Promise: founding $400 leads the Discovery price row, $600 is the note.
  const promise = pages.promise;
  const row = promise.match(/name: discovery\.name,[\s\S]*?\n  \},/)?.[0] ?? "";
  assert.match(row, /price: founding\.priceLabel/);
  assert.match(row, /then \$\{discovery\.priceLabel\}/);
});

test("proof demo rows: found plus fix <= 30 words, concept labels kept", () => {
  const projects = read("content/projects.ts");
  const pairs = [...projects.matchAll(/friction:\s*\n?\s*(?:"([^"]+)"|'([^']+)'),\s*\n\s*fix: "([^"]+)"/g)];
  assert.equal(pairs.length, 7, `expected 7 demo rows, got ${pairs.length}`);
  for (const [, doubleQuoted, singleQuoted, fix] of pairs) {
    const total = words(doubleQuoted ?? singleQuoted) + words(fix);
    assert.ok(total <= 30, `demo row ${total} words over 30: ${doubleQuoted ?? singleQuoted} / ${fix}`);
  }
  assert.match(pages.proof, /op-demo-label">Concept</);
});

test("offer facts stay exact in plain words", () => {
  const offer = read("content/offer.ts");
  for (const fact of [
    "$400 credit toward Design only if booked within 30 days after Discovery",
    "one small fix a month (no rollover)",
    "Cancel with 7 days notice",
    "run it yourself for $0",
    "do not pay the second half",
    "never rankings, traffic, bookings, or revenue",
    "$200/$200", "$300/$300", "$750/$750", "$450/$450",
  ]) {
    assert.ok(offer.includes(fact), `offer missing fact: ${fact}`);
  }
});

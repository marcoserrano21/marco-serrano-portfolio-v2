// Retrieval brain tests. The engine is plain .mjs, imported directly.
// Fixture chunks mirror the corpus shape; corpus derivation from real
// content sources is pinned by the static checks at the bottom.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { answerQuery, detectFacets, expandQuery } from "../lib/gonBrain.mjs";

const chunks = [
  {
    id: "offer-pricing", topic: "services", title: "Serrano Signal pricing",
    text: "Here is the full price list. Discovery $600 (founding $400 for the first 3, 7 to 10 days), Design $1,500 (14 to 21 days), Launch $900 (14 days).",
    keywords: ["price", "pricing", "cost", "sprints"], facets: ["price"],
  },
  {
    id: "offer-founding", topic: "services", title: "Founding offer",
    text: "Discovery is $400 for the first 3 founding clients, then $600. Same sprint, same 7 to 10 day timeline.",
    keywords: ["founding", "first 3", "discovery"], facets: ["price"],
  },
  {
    id: "offer-timeline", topic: "services", title: "Sprint timelines",
    text: "Discovery runs 7 to 10 days. Design runs 14 to 21 days. Launch runs 14 days. Exact dates are confirmed after kickoff.",
    keywords: ["timeline", "how long", "turnaround"], facets: ["timeline"],
  },
  {
    id: "sprint-design", topic: "sprint-design", title: "Design sprint",
    text: "Design is $1,500 over 14 to 21 days. The design sprint. Discovery carries the $400 upgrade credit toward Design only if booked within 30 days after Discovery.",
    keywords: ["design", "sprint", "price", "timeline"], facets: ["price", "timeline"],
  },
  {
    id: "sprint-discovery", topic: "sprint-discovery", title: "Discovery sprint",
    text: "Discovery is $600 over 7 to 10 days. The recommended starting point. Founding price is $400 for the first 3 clients.",
    keywords: ["discovery", "sprint", "price", "timeline"], facets: ["price", "timeline"],
  },
  {
    id: "virtual-office-overview", topic: "virtual-office", title: "Virtual Office", slug: "virtual-office",
    text: "The private operations dashboard behind Serrano Signal. Clients, projects, and the work itself in one place, with a public demo on sample data. Private app, public sample-data demo, public code.",
    keywords: ["virtual office", "dashboard", "private", "sample"], facets: ["privacy"],
  },
  {
    id: "virtual-office-privacy", topic: "virtual-office", title: "Virtual Office: Private by default", slug: "virtual-office",
    text: "Real client and project data never appears in the public demo. Sample data carries the story instead.",
    keywords: ["virtual office", "private", "privacy", "data"], facets: ["privacy"],
  },
  {
    id: "realcost-overview", topic: "realcost", title: "RealCost", slug: "realcost",
    text: "Turns a price tag into hours of your work. Your exact wage stays on your device, and share links carry the price plus an approximate hours band.",
    keywords: ["realcost", "wage", "hours", "share", "privacy"], facets: ["privacy"],
  },
  {
    id: "offer-contact", topic: "contact", title: "Contact Marco",
    text: "Email Marco at hello@serranosignal.com, or book 30 minutes at calendly.com/mhmjay15/30min.",
    keywords: ["contact", "email", "book", "calendly"], facets: ["contact"],
  },
];

test("multi-intent price plus timeline answers both parts", () => {
  const facets = detectFacets("How much does Discovery cost and how long does it take?");
  assert.ok(facets.includes("price") && facets.includes("timeline"), facets.join(","));
  const answer = answerQuery("How much does Discovery cost and how long does it take?", chunks);
  assert.equal(answer.unknown, false);
  assert.match(answer.text, /\$600/);
  assert.match(answer.text, /7 to 10 days/);
});

test("typo tolerance: prcing snaps to pricing", () => {
  const { corrections } = expandQuery("what is your prcing");
  assert.ok(corrections.some((c) => c.from === "prcing" && c.to === "pricing"));
  const answer = answerQuery("what is your prcing", chunks);
  assert.equal(answer.unknown, false);
  assert.match(answer.text, /\$400/);
});

test("follow-up context carries the last topic", () => {
  const first = answerQuery("Tell me about the Design sprint", chunks);
  assert.equal(first.topic, "sprint-design");
  const follow = answerQuery("how long does that take?", chunks, { topic: first.topic });
  assert.equal(follow.unknown, false);
  assert.match(follow.text, /14 to 21 days/);
  const pivot = answerQuery("what about Discovery?", chunks, { topic: first.topic });
  assert.match(pivot.text, /Discovery/);
});

test("unknown question falls back honestly with brief CTA, invents nothing", () => {
  const answer = answerQuery("What is the capital of France and who won the game last night?", chunks);
  assert.equal(answer.unknown, true);
  assert.match(answer.text, /do not have that one/);
  assert.match(answer.text, /brief/);
  assert.doesNotMatch(answer.text, /\$/);
});

test("founding guardrail: exact $400 and $600, first 3", () => {
  const answer = answerQuery("What is the founding offer price?", chunks);
  assert.match(answer.text, /\$400/);
  assert.match(answer.text, /\$600/);
  assert.match(answer.text, /first 3/);
});

test("Virtual Office privacy: private app, sample data demo", () => {
  const answer = answerQuery("Is Virtual Office private? What data does the demo show?", chunks);
  assert.equal(answer.unknown, false);
  assert.match(answer.text, /private/i);
  assert.match(answer.text, /sample data/i);
});

test("RealCost privacy wording stays accurate", () => {
  const answer = answerQuery("Does RealCost share my exact wage in the link?", chunks);
  assert.equal(answer.unknown, false);
  assert.match(answer.text, /exact wage stays on your device/);
  assert.match(answer.text, /approximate hours band/);
});

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("corpus derives from real content sources, not a copy", () => {
  const corpus = read("lib/gonCorpus.ts");
  for (const source of ["@/content/projects", "@/content/offer", "@/content/resume", "@/content/conversation"]) {
    assert.ok(corpus.includes(source), `corpus must import ${source}`);
  }
  assert.match(corpus, /founding\.priceLabel/);
  assert.match(corpus, /getSprint\("design"\)\.priceLabel/);
});

test("on-device LLM: Prompt API only, no download without tap, no window.ai", () => {
  const onDevice = read("lib/gonOnDevice.ts");
  assert.match(onDevice, /LanguageModel/);
  assert.match(onDevice, /availability\(\)/);
  assert.ok(!onDevice.includes("window.ai"), "deprecated window.ai must not be used");
  const chat = read("components/Chat.tsx");
  assert.match(chat, /Smarter answers on this device \(optional\)/);
  assert.match(chat, /checkOnDevice\(\)/);
});

test("mobile title is Gon on one line, subtitle unchanged", () => {
  const chat = read("components/Chat.tsx");
  assert.match(chat, />Gon<\/h1>/);
  assert.ok(!chat.includes("Marco Serrano · Gon"), "long mobile title must be gone");
  assert.ok(chat.includes("Serrano Signal · Remote"));
});

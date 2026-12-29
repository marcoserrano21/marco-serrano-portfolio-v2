// Final Gon fixes (Dec 28, 2026): "best work" routing, repeat
// "Who is Marco?" variation, Easy Mode killed-concept labeling in
// Gon's work list. Dependency-free, mirrors the real corpus text.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { composeGonAnswer } from "../lib/gonCompose.mjs";
import { normalizeChoiceLabel, pickTurnChoices } from "../lib/gonSuggestions.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

const corpus = [
  {
    id: "work-overview",
    topic: "work",
    standalone: true,
    title: "Shipped work and projects",
    text: "Start with Demo Drive Hub, the whiteboard fix. Virtual Office, RealCost, and Locked-In are shipped tools. Concept demos are concepts, not clients. Coursework is labeled coursework. Easy Mode is a killed concept, portfolio proof only, sample data, not live. Which one sounds like your problem?",
    keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
    facets: ["metrics"],
  },
  {
    id: "personal-who-is-marco",
    topic: "personal",
    standalone: true,
    title: "Who is Marco Serrano",
    text: [
      "Marco runs Serrano Signal in Orlando, Florida.",
      "He lives with his girlfriend, Penny the dog, and cats Pixel and Spock.",
      "Born in the Philippines, family in California, moved in 2021. Filipino food, Hawai'i, Hunter x Hunter, hence Gon.",
    ].join("\n\n"),
    keywords: ["who is marco", "about marco", "marco serrano", "who is he", "bio", "introduce", "personal"],
  },
];

const textOf = (answer) =>
  answer.messages.filter((m) => m.kind === "text").map((m) => m.text).join("\n");

const PROJECT_NEXTS = [
  "virtual-office",
  "spec-demos",
  "realcost",
  "coursework",
  "demo-drive-hub",
  "locked-in",
  "easy-mode",
  "the-shape-of-ai-anxiety",
];

test("Gon 'best work' asks route to shipped work/projects, not personal or fallback", () => {
  for (const q of [
    "best work",
    "Show me Marco's best work",
    "show me his best work",
    "What is Marco's best work?",
    "best projects",
    "Show me the best projects",
  ]) {
    const answer = composeGonAnswer(q, corpus);
    assert.equal(answer.nodeId, "work", `"${q}" must route to the work node`);
    assert.equal(answer.topic, "work", `"${q}" must stay on the work topic`);
    const text = textOf(answer);
    assert.match(text, /Virtual Office/, `"${q}" must list shipped work`);
    assert.match(text, /Demo Drive Hub/, `"${q}" must list shipped work`);
    assert.doesNotMatch(text, /Penny|Pixel|Spock/, `"${q}" must not answer with personal facts`);
    assert.doesNotMatch(text, /do not have|outside what I know|Blank on/i, `"${q}" must not fall back`);
    assert.deepEqual(answer.choices.map((c) => c.label), ["Demo Drive Hub story","Concept demos (labeled)","How can Marco help my business?"]);
    for (const mobile of [true, false]) {
      const first = pickTurnChoices({topic: answer.topic,nodeId: answer.nodeId,baseChoices: answer.choices,turnIndex: 1,mobile});
      const second = pickTurnChoices({topic: answer.topic,nodeId: answer.nodeId,baseChoices: answer.choices,previousChoiceSetKey: first.setKey,turnIndex: 2,mobile});
      assert.equal(first.choices.length, 3);
      assert.equal(second.choices.length, 3);
      assert.notEqual(second.reset, true);
      assert.deepEqual(second.choices.map(c=>c.label), ["Demo Drive Hub story","Concept demos (labeled)","How can Marco help my business?"]);
    }
  }
  assert.equal(normalizeChoiceLabel("Show me Marco's best work"), "work");
  assert.equal(normalizeChoiceLabel("best work"), "work");
});

test("repeat 'Who is Marco?' stays short, plain, and capped", () => {
  const first = composeGonAnswer("Who is Marco?", corpus, undefined, { repeatCount: 0 });
  const repeat = composeGonAnswer("Who is Marco?", corpus, undefined, { repeatCount: 1 });
  assert.equal(textOf(repeat), textOf(first), "plain answers stay consistent, no meta openers");
  const bubbles = first.messages.filter((m) => m.kind === "text").map((m) => m.text);
  assert.ok(bubbles.length <= 3, `max 3 bubbles, got ${bubbles.length}`);
  assert.ok(bubbles.join(" ").split(/\s+/).length <= 55, "max 55 words");
  for (const fact of ["Orlando, Florida", "girlfriend", "Penny", "Pixel", "Spock", "Hunter x Hunter", "Philippines", "Serrano Signal"]) {
    assert.ok(textOf(first).includes(fact), `missing fact ${fact}`);
  }
  assert.deepEqual(first.choices.map((c) => c.label), ["Tell me more about Marco", "What is Marco studying?", "What has Marco built?"]);
});

test("Gon work list labels Easy Mode a killed concept / portfolio proof, not selected or live product", () => {
  const work = composeGonAnswer("Show me Marco's best work", corpus);
  assert.match(textOf(work), /Easy Mode is a killed concept, portfolio proof only, sample data, not live/);
  assert.doesNotMatch(textOf(work), /Selected work|live neighborhood rewards concept/);

  const corpusSrc = read("lib/gonCorpus.ts");
  assert.match(corpusSrc, /Easy Mode is a killed concept, portfolio proof only, sample data, not live/);
  assert.doesNotMatch(corpusSrc, /Easy Mode \(live neighborhood rewards concept/);

  const conversation = read("content/conversation.ts");
  assert.match(conversation, /Killed concept\. Kept as portfolio proof only\./);
  assert.match(conversation, /Not a live product\. No clients or revenue claimed\./);
  assert.doesNotMatch(conversation, /A live neighborhood rewards club concept/);
});

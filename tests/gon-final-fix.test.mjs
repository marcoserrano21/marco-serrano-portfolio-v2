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
    text: "Shipped work and portfolio proof, in order: Virtual Office, Concept Demos: Built Before the Pitch (7 Orlando-area businesses, concept demos, not clients), RealCost, digital marketing coursework (labeled coursework), Demo Drive Hub, Locked-In, Easy Mode (killed concept, kept as portfolio proof only, sample data, not a live or selected product), and The Shape of AI Anxiety. Gon (this portfolio) sits in the archive.",
    keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
    facets: ["metrics"],
  },
  {
    id: "personal-who-is-marco",
    topic: "personal",
    standalone: true,
    title: "Who is Marco Serrano",
    text: [
      "Marco Serrano is the designer and digital marketer behind Serrano Signal in Orlando. Born in the Philippines, with family in California, he moved from California to Florida in 2021 to reset and focus on building simpler tools.",
      "He lives in Lee Vista, Orlando with his girlfriend, his dog Penny, and two cats, Pixel and Spock. His favorite food is any Filipino food, and his favorite place is home, plus seriously Hawai'i because he felt like he belonged there.",
      "By day he works as a customer experience advisor at a major EV company in Orlando. Off the clock: favorite anime is Hunter x Hunter (yes, that is why I am Gon), alongside Jujutsu Kaisen, One Punch Man, and Code Geass. He roots for the LA Lakers, 49ers, and Paper Rex, and plays Valorant, Marvel Rivals, and CS:GO.",
      "Design taste is minimalist, music spans across decades, and his work through Serrano Signal focuses on turning clunky flows into calm ones. Curious about any part of that, or want to see what he has built?",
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
    assert.doesNotMatch(text, /Lee Vista|Penny|Pixel|Spock/, `"${q}" must not answer with personal facts`);
    assert.doesNotMatch(text, /do not have|outside what I know|Blank on/i, `"${q}" must not fall back`);
    // Full project directory, same targets on mobile and desktop.
    assert.deepEqual(answer.choices.map((c) => c.next), PROJECT_NEXTS, `"${q}" choices must be the project directory`);
    for (const mobile of [true, false]) {
      const picked = pickTurnChoices({
        topic: answer.topic,
        nodeId: answer.nodeId,
        baseChoices: answer.choices,
        turnIndex: 2,
        mobile,
      });
      assert.deepEqual(
        picked.choices.map((c) => c.next),
        PROJECT_NEXTS,
        `"${q}" directory must survive ${mobile ? "mobile" : "desktop"} choice picking`,
      );
      assert.ok(
        picked.choices.some((c) => c.next === "easy-mode" && /killed concept/i.test(c.label)),
        `"${q}" Easy Mode choice must carry the killed-concept label (${mobile ? "mobile" : "desktop"})`,
      );
    }
  }
  assert.equal(normalizeChoiceLabel("Show me Marco's best work"), "work");
  assert.equal(normalizeChoiceLabel("best work"), "work");
});

test("repeat 'Who is Marco?' varies paragraph order, never verbatim", () => {
  const first = composeGonAnswer("Who is Marco?", corpus, undefined, { repeatCount: 0 });
  const repeat1 = composeGonAnswer("Who is Marco?", corpus, undefined, { repeatCount: 1 });
  const repeat2 = composeGonAnswer("Who is Marco?", corpus, undefined, { repeatCount: 2 });
  assert.notEqual(textOf(repeat1), textOf(first), "first repeat must not replay verbatim");
  assert.notEqual(textOf(repeat2), textOf(first), "second repeat must not replay verbatim");
  assert.notEqual(textOf(repeat2), textOf(repeat1), "repeats must differ from each other");
  // Same facts, different sequence: first bubble changes, facts all remain.
  const firstBubble = (a) => a.messages.find((m) => m.kind === "text")?.text ?? "";
  assert.notEqual(firstBubble(repeat1), firstBubble(first));
  for (const fact of ["Lee Vista", "girlfriend", "Penny", "Pixel", "Spock", "Hunter x Hunter", "Philippines", "Serrano Signal"]) {
    assert.ok(textOf(repeat1).includes(fact), `repeat missing fact ${fact}`);
  }
  // Chip path shares the counter and rotates instead of replaying the node.
  const chat = read("components/Chat.tsx");
  assert.match(chat, /next === "personal"[\s\S]*?askedCountsRef\.current\.get\("who is marco\?"\)/);
  assert.match(chat, /Same Marco, fresh angle/);
});

test("Gon work list labels Easy Mode a killed concept / portfolio proof, not selected or live product", () => {
  const work = composeGonAnswer("Show me Marco's best work", corpus);
  assert.match(textOf(work), /Easy Mode \(killed concept, kept as portfolio proof only[^)]*not a live or selected product\)/);
  assert.doesNotMatch(textOf(work), /Selected work|live neighborhood rewards concept/);

  const corpusSrc = read("lib/gonCorpus.ts");
  assert.match(corpusSrc, /Easy Mode \(killed concept, kept as portfolio proof only, sample data, not a live or selected product\)/);
  assert.doesNotMatch(corpusSrc, /Easy Mode \(live neighborhood rewards concept/);

  const conversation = read("content/conversation.ts");
  assert.match(conversation, /Easy Mode \(killed concept, kept as portfolio proof only\)/);
  assert.match(conversation, /\{ label: "Easy Mode \(killed concept\)", next: "easy-mode" \}/);
  assert.match(conversation, /A killed neighborhood rewards club concept, kept as portfolio proof only/);
  assert.doesNotMatch(conversation, /A live neighborhood rewards club concept/);
});

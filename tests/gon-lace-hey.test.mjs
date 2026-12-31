import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { composeGonAnswer } from "../lib/gonCompose.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("Gon introduces as Hey, I'm Gon, never Yo", () => {
  for (const f of ["content/conversation.ts", "components/Chat.tsx", "lib/gonCorpus.ts", "lib/personalization.mjs"]) {
    assert.doesNotMatch(read(f), /Yo, (I'm Gon|welcome back)/, f);
  }
  assert.match(read("content/conversation.ts"), /Hey, I'm Gon!/);
});

test("typed Gon uses LACE acknowledgement before facts", () => {
  const corpus = [{ id: "x", topic: "services", title: "Help", text: "Marco builds websites and marketing for people ready to grow.", keywords: ["help", "business"], facets: [] }];
  const answer = composeGonAnswer("How can Marco help my business?", corpus);
  assert.match(answer.messages[0].text, /Got it!/);
  assert.match(answer.messages.map((m) => m.text).join(" "), /Marco builds websites/);
  assert.equal(answer.choices.length, 3);
});

test("desktop laptop tablet start with same Gon open and consistent dock icon", () => {
  const desktop = read("components/DesktopExperience.tsx");
  assert.match(desktop, /chat: \{ open: false/);
  assert.match(desktop, /forceClosed = id === "contact" \|\| id === "chat"/); // Dec 30 stage first
  assert.doesNotMatch(desktop, /GonAvatar/);
  assert.match(desktop, /<AppIcon name=\{app\.name\} theme=\{theme\} \/>/);
  assert.match(desktop, /<Chat desktopFrame/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const conversation = readFileSync(new URL("../content/conversation.ts", import.meta.url), "utf8");
const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const corpus = readFileSync(new URL("../lib/gonCorpus.ts", import.meta.url), "utf8");
const knowledge = readFileSync(new URL("../content/gonKnowledge.ts", import.meta.url), "utf8");

// Marco Dec 27 2026: Gon welcomes and hooks first. No pricing until the
// visitor asks or taps for it. Offer stays reachable, never the opener.
test("Gon opening hooks with a question, no pricing", () => {
  const start = conversation.slice(conversation.indexOf("  start: {"), conversation.indexOf("  about: {"));
  assert.match(start, /Yo, welcome in\. I am Gon\./);
  assert.match(start, /when was the last time a website actually made booking easy/);
  assert.match(start, /dry-erase whiteboard/);
  assert.doesNotMatch(start.split("followUps")[0], /\$\d|pricing|Discovery|Founding/i);
  assert.match(start, /Tell me the whiteboard story/);
  assert.match(start, /Okay, what does it cost\?/);
});

test("mobile Gon opening has no price and stays short", () => {
  const block = chat.slice(chat.indexOf("const mobileShort"), chat.indexOf("const mobileChoiceLabels"));
  const start = block.slice(block.indexOf("start: {"), block.indexOf("services: {"));
  assert.match(start, /Yo, welcome in\. I am Gon\./);
  assert.doesNotMatch(start, /\$|Pricing|Discovery|Founding/);
});

test("typed greeting does not lead with pricing", () => {
  assert.doesNotMatch(corpus, /Ask about Discovery pricing/);
  assert.match(corpus, /Yo, welcome in\. I am Gon/);
  assert.doesNotMatch(knowledge, /Want to talk work \(Discovery/);
});

test("Gon copy carries no em dashes in rewritten turns", () => {
  for (const src of [conversation, chat]) {
    const gonLines = src.split("\n").filter((l) => /welcome in|whiteboard story|what does it cost|Which problem looks familiar/.test(l));
    for (const line of gonLines) assert.doesNotMatch(line, /—/);
  }
});

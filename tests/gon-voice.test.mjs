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
  assert.match(start, /Hey, I'm Gon!/);
  assert.match(start, /Websites, marketing, and AI tools for people ready to grow\. What sounds good\?/);
  assert.doesNotMatch(start, /booking easy/);
  assert.doesNotMatch(start, /\$\d|pricing|Discovery|Founding/i);
  assert.match(start, /choices: startChoices/);
  assert.match(conversation, /label: "Who is Marco\?"/);
  assert.match(conversation, /label: "What has Marco built\?"/);
  assert.match(conversation, /label: "How can Marco help my business\?"/);
  assert.doesNotMatch(start, /Work with Marco|followUps/);
});

test("mobile Gon opening has no price and stays short", () => {
  const block = chat.slice(chat.indexOf("const mobileShort"), chat.indexOf("const mobileChoiceLabels"));
  const start = block.slice(block.indexOf("start: {"), block.indexOf("contact: {"));
  assert.match(start, /Hey, I'm Gon!/);
  assert.doesNotMatch(start, /booking easy|Work with Marco/);
  assert.doesNotMatch(start, /\$|Pricing|Discovery|Founding/);
});

test("typed greeting does not lead with pricing", () => {
  assert.doesNotMatch(corpus, /Ask about Discovery pricing/);
  assert.match(corpus, /Hey, I'm Gon! I'll help you get to know Marco\. Websites, marketing, and AI tools for people ready to grow/);
  assert.doesNotMatch(knowledge, /Want to talk work \(Discovery/);
});

test("Gon copy carries no em dashes in rewritten turns", () => {
  for (const src of [conversation, chat]) {
    const gonLines = src.split("\n").filter((l) => /welcome in|whiteboard story|what does it cost|Which problem looks familiar/.test(l));
    for (const line of gonLines) assert.doesNotMatch(line, /—/);
  }
});

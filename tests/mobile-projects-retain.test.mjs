import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { pickTurnChoices } from "../lib/gonSuggestions.mjs";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const loader = readFileSync(new URL("../components/MobileLoader.tsx", import.meta.url), "utf8");
const convo = readFileSync(new URL("../content/conversation.ts", import.meta.url), "utf8");
const projects = readFileSync(new URL("../content/projects.ts", import.meta.url), "utf8");

test("Gon work lists top 4 then asks More?", () => {
  assert.match(convo, /projectList", slugs: \["demo-drive-hub", "virtual-office", "spec-demos", "realcost"\]/);
  assert.match(convo, /Do you want to see more projects\?/);
  const r = pickTurnChoices({ nodeId: "work", baseChoices: [] });
  assert.deepEqual(r.choices.map((c) => c.label), ["More?", "How can Marco help my business?", "What does it cost?"]);
});

test("More? lists the rest, covering every project exactly once", () => {
  const top = ["demo-drive-hub", "virtual-office", "spec-demos", "realcost"];
  const rest = ["coursework", "locked-in", "easy-mode", "the-shape-of-ai-anxiety", "gon"];
  assert.match(convo, new RegExp(`projectList", slugs: \\[${rest.map((s) => `"${s}"`).join(", ")}\\]`));
  const slugs = [...projects.matchAll(/slug: "([a-z-]+)",\n    title:/g)].map((m) => m[1]);
  assert.deepEqual([...top, ...rest].sort(), slugs.sort());
  const r = pickTurnChoices({ nodeId: "work-more", baseChoices: [] });
  assert.equal(r.choices.length, 3);
});

test("Everything sheet lists all projects", () => {
  assert.match(chat, /All projects/);
  assert.match(chat, /projects\.map\(\(item\) =>/);
  assert.match(chat, /visit\(item\.slug, item\.title\)/);
});

test("Gon conversation retained in session across case study back", () => {
  assert.match(chat, /gon-transcript-v1/);
  assert.match(chat, /sessionStorage\.setItem\(transcriptKey/);
  assert.match(chat, /sessionStorage\.getItem\(transcriptKey\)/);
  assert.match(chat, /restoreScrollRef/);
  assert.doesNotMatch(chat, /localStorage\.setItem\(transcriptKey/);
});

test("Gon retention covers any page or link, not only case studies", () => {
  // Synchronous flush before any anchor navigation, pagehide, tab hide.
  assert.match(chat, /addEventListener\("pagehide", flush\)/);
  assert.match(chat, /addEventListener\("beforeunload", flush\)/);
  assert.match(chat, /visibilitychange/);
  assert.match(chat, /closest\?\.\("a\[href\]"\)/);
  assert.match(chat, /document\.addEventListener\("click", onClick, true\)/);
  // Draft, last topic, and a still-typing turn survive the trip.
  assert.match(chat, /draft,/);
  assert.match(chat, /lastTopic: lastTopic\.current/);
  assert.match(chat, /pending: true/);
  assert.match(chat, /restoredPendingRef/);
  // Returning home from another route skips the intro replay; refresh does not.
  assert.match(loader, /gon-transcript-v1/);
  assert.match(loader, /nav\?\.type !== "reload"/);
  // Still same-tab only: typed questions never persist past the tab.
  assert.doesNotMatch(chat, /localStorage\.setItem\(transcriptKey/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GON_ORIGINAL_CHOICES, GON_SCRIPTED_CHOICES, gonFlowChoices, pickTurnChoices } from "../lib/gonSuggestions.mjs";
const conv = readFileSync(new URL("../content/conversation.ts", import.meta.url), "utf8");
const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
test("start exactly original 3, no booking opener, no Work with Marco", () => {
  assert.deepEqual(GON_ORIGINAL_CHOICES.map(c=>c.label), ["Who is Marco?","What has Marco built?","How can Marco help my business?"]);
  for (const mobile of [true,false]) {
    const r = pickTurnChoices({nodeId:"start",turnIndex:0,mobile});
    assert.equal(r.choices.length,3); assert.equal(r.followUps,undefined);
    assert.ok(!r.choices.some(c=>c.label==="Work with Marco"));
  }
  assert.doesNotMatch(conv+chat, /booking easy/);
});
test("each branch exactly 3, no repeats within set", () => {
  for (const node of ["personal","work","services"]) {
    const r = pickTurnChoices({nodeId:node,turnIndex:1});
    assert.equal(r.choices.length,3,node);
    assert.equal(new Set(r.choices.map(c=>c.label)).size,3,node);
    assert.deepEqual(r.choices.map(c=>c.label), GON_SCRIPTED_CHOICES[node].map(c=>c.label));
  }
});
test("no reset after 2 steps: choices follow the last answer at any depth", () => {
  const r = pickTurnChoices({nodeId:"work",turnIndex:2});
  assert.notEqual(r.reset,true); assert.equal(r.resetLine,undefined);
  assert.deepEqual(r.choices.map(c=>c.label), ["Demo Drive Hub story","Concept demos (labeled)","How can Marco help my business?"]);
  assert.equal(gonFlowChoices("personal",2).reset,false);
  assert.deepEqual(gonFlowChoices("personal",9).choices.map(c=>c.label), ["Tell me more about Marco","What is Marco studying?","What has Marco built?"]);
});
test("mobile no scrollbars, stacked 44px choices, Ask Gon whole box", () => {
  assert.match(css, /\.chat-scroll::-webkit-scrollbar \{ display: none/);
  assert.match(css, /\.choice-row \{ min-height: 44px; width: 100%; \}/);
  assert.match(chat, /onPointerDown=\{focusComposerFromBox\}/);
  assert.match(chat, /"Ask Gon"/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const headers = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const wave = readFileSync(new URL("../components/ParticleWave.tsx", import.meta.url), "utf8");
test("CSP sets style-src-elem and style-src-attr explicitly", () => {
  assert.match(headers, /style-src-elem 'self' 'unsafe-inline' https:\/\/www\.googletagmanager\.com/);
  assert.match(headers, /style-src-attr 'unsafe-inline'/);
});
test("chat scroll persistence is frame-coalesced, not per-event", () => {
  assert.match(chat, /scrollSaveFrame/);
  assert.doesNotMatch(chat, /onScroll=\{\(e\) => \{\s*try \{/);
});
test("particle wave point budget stays capped", () => {
  assert.match(wave, /Math\.min\(168,/);
  assert.match(wave, /const rows = 46;/);
});

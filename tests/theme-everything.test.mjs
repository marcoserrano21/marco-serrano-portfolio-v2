import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const globals = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
test("Deep Forest light desk tokens are light, dark desk tokens are forest",()=>{
  const light = tokens.split('html[data-palette="deep-forest"] {')[1].split('}')[0];
  assert.match(light,/--desk-text: #10231B;/);
  assert.doesNotMatch(light,/--desk-surface: #10231B;/);
  const dark = tokens.split('html[data-theme="dark"][data-palette="deep-forest"] {')[1].split('}')[0];
  assert.match(dark,/--desk-surface: #10231B;/);
  assert.match(dark,/--desk-text: #F7F6F3;/);
});
test("Notes paper, loader, consent popups flip with theme",()=>{
  assert.match(globals,/html\[data-theme="dark"\] \.note-paper\{--paper:#10231B/);
  assert.match(globals,/html:not\(\[data-theme="dark"\]\) \.mobile-loader\{/);
  assert.match(globals,/html:not\(\[data-theme="dark"\]\):has\(\.blog-shell\) \.consent-banner\{/);
});

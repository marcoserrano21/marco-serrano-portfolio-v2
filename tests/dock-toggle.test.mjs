import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const exp = readFileSync("components/DesktopExperience.tsx", "utf8");
const win = readFileSync("components/DesktopWindow.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
test("dock tap toggles focused app closed, raises background app", () => {
  assert.match(exp, /function toggleApp/);
  assert.match(exp, /win\.open && !win\.minimized && focused === name/);
  assert.match(exp, /onClick=\{\(\) => toggleApp\(app\.name\)\}/);
  assert.match(exp, /aria-expanded=/);
  assert.match(exp, /aria-controls=/);
});
test("window glides via phases and stays mounted for state", () => {
  assert.match(win, /"entering" \| "open" \| "leaving"/);
  assert.match(win, /if \(!mounted\) return null/);
  assert.match(css, /\.desk-window\.is-entering/);
  assert.match(css, /transform-origin: 50% 100%/);
  assert.match(css, /0\.34s cubic-bezier/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("Gon never emits employer names", () => {
  const compose = readFileSync("lib/gonCompose.mjs", "utf8");
  const corpus = readFileSync("lib/gonCorpus.ts", "utf8");
  for (const src of [compose, corpus]) {
    assert.match(src, /scrubEmployerNames/);
    for (const name of ["Tesla", "FedEx", "Intertek", "KPMG", "Innovations Design Group"]) {
      assert.ok(src.includes(name), `scrub list missing ${name}`);
    }
  }
  assert.match(corpus, /customer experience advisor at a major EV company/);
});

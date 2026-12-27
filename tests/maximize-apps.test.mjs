import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const resume = readFileSync(new URL("../components/ResumeView.tsx", import.meta.url), "utf8");
const desktop = readFileSync(new URL("../components/DesktopExperience.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");

test("resume maximized stays a centered organized column", () => {
  assert.match(css, /\.resume-app \.resume-view \{\s*width: min\(920px, 100%\);\s*margin-inline: auto;/);
  assert.match(resume, /resume\.skillGroups\.map/);
  assert.match(resume, /Selected work/);
  assert.doesNotMatch(resume, /resume\.skills\.map/);
  assert.doesNotMatch(css, /\.resume-experience > h3/);
});

test("notes are college-ruled paper", () => {
  assert.match(css, /--rule: 32px/);
  assert.match(css, /repeating-linear-gradient\(to bottom/);
  assert.match(css, /--margin-line/);
  assert.match(css, /\.note-body p \{[^}]*line-height: var\(--rule\)/s);
});

test("handwritten font only for Ideas and Right now", () => {
  assert.match(desktop, /note\.id === "ideas" \|\| note\.id === "now" \? "is-handwritten"/);
  assert.match(layout, /Caveat/);
  assert.match(css, /\.note-paper\.is-handwritten \.note-body p \{\s*font-family: var\(--font-hand\)/);
});

// Maximized case-study layout gates: one centered editorial column,
// capped prose measure, visual breakout, no two-column reading order.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const route = readFileSync(join(root, "app/work/[slug]/page.tsx"), "utf8");

test("case study is a centered capped column in every state", () => {
  assert.match(css, /\.case-study \{[^}]*width: min\(1120px, 100%\);[^}]*margin-inline: auto;/s);
  assert.ok(!css.includes(".desktop-case-study .case-study {\n  max-width: none;"), "maximized must not uncap width");
});

test("prose measure caps at 72ch, visuals break out to 880px", () => {
  assert.match(css, /\.case-study > section \{[^}]*width: min\(72ch, 100%\);/s);
  assert.match(css, /\.case-visuals \{[^}]*width: min\(880px, 100%\);[^}]*margin-inline: auto;/s);
});

test("no two-column case-study grid scrambles reading order", () => {
  assert.ok(!/\.desktop-case-study \.case-study \{\s*grid-template-columns/.test(css));
});

test("standalone route matches the maximized column", () => {
  assert.match(route, /case-route mesh/);
  assert.match(route, /max-w-\[1120px\]/);
  assert.match(css, /\.case-route \{\s*container-type: inline-size;/);
});

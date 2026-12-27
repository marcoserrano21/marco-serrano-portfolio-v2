import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("hero breathing space is one equal token on every side", () => {
  assert.match(css, /\.bento-hero \{\s*\/\*[^*]*\*\/\s*--hero-pad: 26px;\s*grid-column: span 7;\s*padding: var\(--hero-pad\);/);
  assert.match(css, /padding-top: calc\(var\(--hero-pad\) - 16px\);/);
  assert.match(css, /--hero-pad: clamp\(28px, 1\.9vw, 34px\);\s*padding: var\(--hero-pad\);/);
  assert.doesNotMatch(css, /\.bento-hero \{\s*grid-column: span 7;\s*padding: 26px 28px;/);
});

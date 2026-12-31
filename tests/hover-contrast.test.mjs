import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const globals = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const apply = readFileSync(new URL("../app/apply/apply.css", import.meta.url), "utf8");

test("bento live pill never uses dark-on-cream app tokens", () => {
  assert.match(globals, /\.bento-card \.project-live-pill\{[^}]*color:var\(--desk-text\)/);
  assert.match(globals, /\.bento-card \.project-live-pill:hover/);
});

test("bento link hovers are sprout on dark Deep Forest cards", () => {
  for (const sel of [".discover-links a:hover", ".bento-shipped-live:hover"]) {
    assert.ok(
      globals.includes(`html[data-theme="dark"][data-palette="deep-forest"] .bento-card ${sel}`),
      sel,
    );
  }
  assert.match(globals, /deep-forest[\s\S]*?color:#D8F3A5;/);
});

test("apply primary is sprout fill with forest ink in light and dark", () => {
  assert.ok((apply.match(/--apply-primary-bg: #d8f3a5;/g) || []).length >= 3);
  assert.match(apply, /\.apply-btn\.primary \{\s*background: var\(--apply-primary-bg\);/);
  assert.match(apply, /\.apply-btn\.primary:not\(:disabled\):hover,\s*\.apply-btn\.primary:not\(:disabled\):focus-visible/);
});

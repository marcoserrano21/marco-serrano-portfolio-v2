import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const css = fs.readFileSync("app/apply/apply.css", "utf8");
const tsx = fs.readFileSync("app/apply/ApplyFlow.tsx", "utf8");

test("pill text vertically centered: field-label rule cannot override choice pills", () => {
  // Root cause Dec 31: `.apply-field label` (baseline align, margin,
  // weight) outranked `.apply-choice`, so stretched pills sat text high
  // with more empty space below than above.
  assert.match(css, /\.apply-field label:not\(\.apply-choice\):not\(\.apply-check-row\) \{/);
  assert.doesNotMatch(css, /\.apply-field label \{/);
  assert.match(css, /\.apply-choice \{[^}]*align-items: center;[^}]*justify-content: center;/);
  // Optical center: equal space above/below visible letters
  assert.match(css, /\.apply-choice-text \{[^}]*text-box-trim: trim-both;[^}]*text-box-edge: cap alphabetic;/);
});

test("Continue greyed out until the step has a usable answer, all steps", () => {
  assert.match(tsx, /const stepReady = validateStep\(index, answers\) === "";/);
  assert.match(tsx, /className="apply-btn primary" onClick=\{handleNext\} disabled=\{!stepReady\}/);
  assert.match(tsx, /const contactReady = validateContact\(contact\) === null;/);
  assert.match(tsx, /type="submit" className="apply-btn primary" disabled=\{!contactReady\}/);
  assert.match(css, /\.apply-btn\.primary:disabled \{[^}]*background: var\(--apply-surface2\);[^}]*color: var\(--apply-muted\);[^}]*cursor: not-allowed;/);
  assert.match(css, /\.apply-btn\.primary:not\(:disabled\):hover/);
});

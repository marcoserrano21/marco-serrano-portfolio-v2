import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const css = fs.readFileSync("app/apply/apply.css", "utf8");
const tsx = fs.readFileSync("app/apply/ApplyFlow.tsx", "utf8");

test("step 3 platform chips: Other uses the same single icon column", () => {
  // No double icon (checkbox + globe) pushing Other text out of line
  assert.match(tsx, /isOther && !showPlatformIcon/);
  assert.match(tsx, /apply-choice apply-choice--platform/);
  assert.match(
    tsx,
    /apply-platform-icon[\s\S]*?isOther \? \([\s\S]*?apply-choice-indicator[\s\S]*?PlatformIcon/,
  );
});

test("platform icon and text center-aligned, fixed column", () => {
  assert.match(css, /\.apply-platform-icon \{[^}]*width: 22px;[^}]*height: 22px;[^}]*align-items: center;[^}]*justify-content: center;/);
  assert.match(css, /\.apply-choice--platform \{[^}]*align-items: center;/);
  assert.match(css, /\.apply-choice-text \{[^}]*display: inline-flex;[^}]*align-items: center;/);
  assert.match(css, /\.apply-platform-icon \.apply-choice-indicator \{[^}]*margin: 0 auto;/);
});

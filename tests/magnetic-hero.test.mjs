import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const desktop = readFileSync(new URL("../components/DesktopExperience.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("hero Start a brief is magnetic, transform only", () => {
  assert.match(desktop, /bento-primary-btn is-magnetic/);
  assert.match(desktop, /--mag-x/);
  assert.match(desktop, /pointerType !== "mouse"/);
  assert.match(desktop, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.bento-primary-btn\.is-magnetic:hover/);
  assert.match(css, /translate\(var\(--mag-x, 0px\), var\(--mag-y, 0px\)\)/);
  // Two magnetic buttons on the stage: hero primary + flagship live pill.
  assert.equal(desktop.match(/is-magnetic/g).length, 2);
});

test("flagship Demo Drive Hub live pill is magnetic, transform only", () => {
  assert.match(desktop, /project-live-pill is-magnetic[\s\S]{0,200}Open live Demo Drive Hub/);
  assert.match(css, /\.bento-proof \.project-live-pill\.is-magnetic:hover\{transform:translate\(var\(--mag-x,0px\),var\(--mag-y,0px\)\)/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\.bento-proof \.project-live-pill\.is-magnetic/);
});

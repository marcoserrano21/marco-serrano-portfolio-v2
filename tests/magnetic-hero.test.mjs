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
  // Exactly one magnetic button on the stage: the hero primary.
  assert.equal(desktop.match(/is-magnetic/g).length, 1);
});

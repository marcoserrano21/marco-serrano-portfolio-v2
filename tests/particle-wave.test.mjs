import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const wave = readFileSync("components/ParticleWave.tsx", "utf8");
const desktop = readFileSync("components/DesktopExperience.tsx", "utf8");
const css = readFileSync("app/tokens.css", "utf8") + readFileSync("app/globals.css", "utf8");
test("wave mounts for intro sequence and stage hidden, desktop only", () => {
  assert.match(desktop, /<ParticleWave \/>/);
  assert.match(css, /\.desktop:has\(\.studio-wall\.is-hidden\) \.particle-wave \{ opacity: 1; \}/);
  assert.doesNotMatch(readFileSync("components/Chat.tsx", "utf8"), /ParticleWave/);
});
test("performance guards pinned", () => {
  assert.match(wave, /Math\.min\(window\.devicePixelRatio \|\| 1, 1\.25\)/);
  assert.match(wave, /time - lastFrame < 33/);
  assert.match(wave, /visibilitychange/);
  assert.match(wave, /IntersectionObserver/);
  assert.match(wave, /prefers-reduced-motion/);
  assert.match(wave, /cancelAnimationFrame/);
  assert.match(css, /pointer-events: none/);
});

test("wave colors exist for every theme mode", () => {
  for (const selector of [
    'html[data-theme="ios"]',
    'html[data-theme="dark"]',
    'html[data-palette="porcelain"]',
    'html[data-palette="midnight"]',
    'html[data-palette="bone"]',
  ]) {
    const block = css.slice(css.indexOf(`${selector} {\n  --wave-bg:`));
    assert.match(block.slice(0, 1200), /--wave-bg:/, selector);
    assert.match(block.slice(0, 1200), /--wave-particle:/, selector);
    assert.match(block.slice(0, 1200), /--wave-crest:/, selector);
  }
  // Canvas reads tokens and recolors live on theme/palette change;
  // no hardcoded black slab in any mode.
  assert.match(wave, /getPropertyValue\("--wave-bg"\)/);
  assert.match(wave, /MutationObserver/);
  assert.match(wave, /attributeFilter: \["data-theme", "data-palette"\]/);
  assert.doesNotMatch(wave, /fillStyle = "#010409"/);
  assert.match(css, /background:[\s\S]*?var\(--wave-bg\)/);
});

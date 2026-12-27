import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const wave = readFileSync("components/ParticleWave.tsx", "utf8");
const desktop = readFileSync("components/DesktopExperience.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
test("wave mounts only when stage hidden, desktop only", () => {
  assert.match(desktop, /stageHidden \? <ParticleWave \/> : null/);
  assert.doesNotMatch(readFileSync("components/Chat.tsx", "utf8"), /ParticleWave/);
});
test("performance guards pinned", () => {
  assert.match(wave, /Math\.min\(window\.devicePixelRatio \|\| 1, 1\.5\)/);
  assert.match(wave, /time - lastFrame < 33/);
  assert.match(wave, /visibilitychange/);
  assert.match(wave, /IntersectionObserver/);
  assert.match(wave, /prefers-reduced-motion/);
  assert.match(wave, /cancelAnimationFrame/);
  assert.match(css, /pointer-events: none/);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const loader = readFileSync("components/MobileLoader.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const chat = readFileSync("components/Chat.tsx", "utf8");
const gonAvatar = readFileSync("components/GonAvatar.tsx", "utf8");

test("loader is mounted once in the root layout", () => {
  assert.match(layout, /import \{ MobileLoader \}/);
  assert.equal(layout.match(/<MobileLoader \/>/g).length, 1);
});

test("loader is unified mobile + desktop, consistent (Marco Dec 30)", () => {
  assert.match(loader, /LOADER_DESKTOP_FIRST_MS = 2800/);
  assert.match(loader, /LOADER_DESKTOP_RETURNING_MS = 1600/);
  assert.match(loader, /data-device=\{device\}/);
  assert.doesNotMatch(css, /@media \(min-width: 768px\) \{\s*\.mobile-loader \{ display: none/);
  // Exit sequence: wave, then bento, then Hide Stage last.
  assert.match(loader, /dataset\.intro = "wave"/);
  assert.match(loader, /dataset\.intro = "bento"/);
  assert.match(loader, /dataset\.intro = "toggle"/);
  assert.match(css, /html\[data-intro="wave"\] \.desktop \.particle-wave/);
  assert.match(css, /@keyframes site-intro-bento/);
  assert.match(css, /@keyframes site-intro-toggle/);
  // Loader A clean chosen by Marco Dec 30: no Gon peek anywhere.
  assert.doesNotMatch(loader, /gonPeek|site-loader-gon-peek/);
  assert.doesNotMatch(css, /site-loader-gon-peek/);
  // Home only: it fades into the Gon chat, other routes never gated.
  assert.match(loader, /window\.location\.pathname !== "\/"/);
});

test("first visit locked 4.5s with no skip; returning faster with skip + tap", () => {
  assert.match(loader, /LOADER_FIRST_MS = 4500/);
  assert.match(loader, /LOADER_RETURNING_MS = 2600/);
  assert.match(loader, /const skippable = variant === "returning"/);
  assert.match(loader, /onClick=\{skippable \? dismiss : undefined\}/);
  assert.match(loader, /\{skippable \? \(/);
  assert.match(loader, /Skip intro/);
});

test("refresh repeats: visited flag only picks the variant, runs every load", () => {
  assert.match(loader, /LOADER_VISITED_KEY = "marco-loader-visited-v1"/);
  assert.match(loader, /localStorage\.getItem\(LOADER_VISITED_KEY\)/);
  assert.match(loader, /localStorage\.setItem\(LOADER_VISITED_KEY, "1"\)/);
  // Refresh still replays: the only session gate is returning from
  // another page/link into a retained Gon conversation (Marco Dec 30),
  // and it explicitly excludes navigation type "reload".
  assert.match(loader, /gon-transcript-v1/);
  assert.match(loader, /nav\?\.type !== "reload"/);
});

test("reduced motion gets a poster and a short fade, never a trap", () => {
  assert.match(loader, /prefers-reduced-motion: reduce/);
  assert.match(loader, /LOADER_REDUCED_MS = 700/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.mobile-loader \*/s);
  assert.match(css, /\.mobile-loader-name, \.mobile-loader-tagline \{ opacity: 1; transform: none; \}/);
});

test("failsafe: JS hard timeout and CSS auto-dismiss both exist", () => {
  assert.match(loader, /LOADER_FAILSAFE_MS = 6500/);
  assert.match(css, /animation: mobile-loader-failsafe 1ms linear 6500ms forwards/);
  assert.match(css, /@keyframes mobile-loader-failsafe \{\s*to \{ opacity: 0; visibility: hidden; pointer-events: none; \}/);
});

test("dark forest ground, cream text, sprout mark, tagline", () => {
  assert.match(css, /#10231B/);
  assert.match(css, /color: #F7F6F3/);
  assert.match(css, /#D8F3A5/);
  assert.match(loader, /Websites, marketing, and AI tools for people ready to grow\./);
  assert.match(loader, /MARCO SERRANO/);
  // Marco Dec 30 2026: no Serrano Signal text anywhere in the loader.
  assert.doesNotMatch(loader, /Serrano Signal|SERRANO SIGNAL|mobile-loader-eyebrow/);
  assert.doesNotMatch(css, /mobile-loader-eyebrow/);
  // No pricing in the loader, no sound.
  assert.doesNotMatch(loader, /\$\d|Audio|audio/);
});

test("v4 smooth sequence: final-weight M mask, transform-only type", () => {
  // Marco Dec 30 2026: no skinny stroke crossfading into a bold
  // fill, no rugged animated letter-spacing. Final-weight filled
  // M revealed by mask; type moves transform/opacity only.
  assert.match(css, /@keyframes mobile-loader-mark-reveal/);
  assert.match(css, /clip-path: inset\(0 0 100% 0\)/);
  assert.match(css, /\.mobile-loader-m-fill \{ opacity: 1; \}/);
  assert.doesNotMatch(loader, /mobile-loader-m-stroke|strokeWidth|stroke=/);
  assert.doesNotMatch(css, /mobile-loader-m-stroke|stroke-dashoffset|mobile-loader-draw|mobile-loader-mark-settle|mobile-loader-fill/);
  const nameKf = css.match(/@keyframes mobile-loader-name \{[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(nameKf, /letter-spacing/);
  assert.match(css, /@keyframes mobile-loader-mark-reveal \{[\s\S]*?32%, 100%/);
  assert.match(css, /@keyframes mobile-loader-name \{\s*0%, 36% \{ opacity: 0/);
  assert.match(css, /58%, 100% \{ opacity: 1; transform: translate3d\(0, 0, 0\); \}/);
  assert.match(css, /@keyframes mobile-loader-tagline \{\s*0%, 56% \{ opacity: 0/);
  assert.match(css, /76%, 100% \{ opacity: 1; transform: translate3d\(0, 0, 0\); \}/);
  const stage = css.match(/\.mobile-loader-stage \{([^}]*)\}/)[1];
  assert.match(stage, /gap: 52px/);
  const words = css.match(/\.mobile-loader-words \{([^}]*)\}/)[1];
  assert.match(words, /gap: 28px/);
  assert.match(words, /min-height: 122px/);
  assert.match(css, /\.mobile-loader-name \{[\s\S]*?margin: 0;[\s\S]*?min-height: 36px;/);
  assert.match(css, /\.mobile-loader-tagline \{[\s\S]*?margin: 0;[\s\S]*?min-height: 48px;/);
  assert.match(css, /\.mobile-loader\.is-leaving \{\s*opacity: 0/);
  for (const gone of ["mobile-loader-ring", "mobile-loader-letter", "mobile-loader-bubble", "mobile-loader-glow", "mobile-loader-eyebrow"]) {
    assert.doesNotMatch(css, new RegExp(gone), gone);
    assert.doesNotMatch(loader, new RegExp(gone), gone);
  }
});

test("Gon face replaces the G in the header, 3 movements looping", () => {
  assert.match(chat, /import \{ GonAvatar \}/);
  assert.match(chat, /<GonAvatar \/>/);
  assert.doesNotMatch(chat, /className="gon-avatar"[^>]*>\s*G\s*</);
  // Generated portrait image, no SVG or vectors (Marco Dec 30).
  assert.match(gonAvatar, /gon-avatar\.png/);
  assert.doesNotMatch(gonAvatar, /<svg/);
  assert.doesNotMatch(css, /\.gon-face/);
  // Three sequential movements on one infinite loop + reduced motion.
  assert.match(css, /@keyframes gon-avatar-move/);
  assert.match(css, /animation: gon-avatar-move 6s ease-in-out infinite/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.gon-avatar-img/);
});

test("skip target is 48px, fill-only, no highlighted border", () => {
  const skip = css.match(/\.mobile-loader-skip \{([^}]*)\}/)[1];
  assert.match(skip, /min-height: 48px/);
  assert.match(skip, /border: 1px solid transparent/);
  assert.match(css, /\.mobile-loader-skip:focus-visible \{\s*outline: none;\s*box-shadow: inset/);
});

test("consent banner waits for the loader and sits below it", () => {
  assert.match(css, /html\[data-mobile-loader="active"\] \.consent-banner \{\s*opacity: 0;\s*visibility: hidden;\s*pointer-events: none;/);
  assert.match(loader, /dataset\.mobileLoader = "active"/);
  const loaderZ = Number(css.match(/\.mobile-loader \{[^}]*z-index: (\d+)/s)[1]);
  assert.ok(loaderZ > 120, "loader above consent banner z-index 120");
});

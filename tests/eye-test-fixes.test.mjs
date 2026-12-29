// Marco eye-test fixes: header breathing space, contact restore & engagement
// nudge, and Demo Drive Hub Notion readMore link.
// Plain node:test plus fs reads, no extra dependencies.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

const css = read("app/globals.css");
const exp = read("components/DesktopExperience.tsx");
const chat = read("components/Chat.tsx");
const caseView = read("components/CaseStudyView.tsx");
const projects = read("content/projects.ts");

function rule(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = [...source.matchAll(new RegExp(`(?<!,)\\n\\s*${escaped}\\s*\\{([^}]*)\\}`, "g"))];
  assert.ok(matches.length > 0, `missing CSS rule for ${selector}`);
  return matches[0][1];
}

function mediaBlock(source, query) {
  const start = source.indexOf(query);
  assert.ok(start >= 0, `missing media block: ${query}`);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  assert.fail(`unclosed media block: ${query}`);
}

function pxInline(body, selector) {
  const padInline = body.match(/padding-inline:\s*(\d+)px;/);
  if (padInline) return Number(padInline[1]);
  const padShorthand = body.match(/padding:\s*\d+(?:px)?\s+(\d+)px;/);
  if (padShorthand) return Number(padShorthand[1]);
  assert.fail(`missing horizontal padding in ${selector}`);
}

test("desktop .mac-menu has >= 56px height, >= 12px gaps, and >= 16px button padding-inline", () => {
  const menu = rule(css, ".mac-menu");
  const h = Number(menu.match(/height:\s*(\d+)px;/)?.[1] ?? 0);
  const gap = Number(menu.match(/gap:\s*(\d+)px;/)?.[1] ?? 0);
  assert.ok(h >= 56, `.mac-menu height must be >= 56px, got ${h}`);
  assert.ok(gap >= 12, `.mac-menu gap must be >= 12px, got ${gap}`);

  const leftRight = css.match(/\.menu-left,\s*\.menu-right\s*\{([^}]*)\}/)?.[1] ?? "";
  const lrGap = Number(leftRight.match(/gap:\s*(\d+)px;/)?.[1] ?? 0);
  assert.ok(lrGap >= 12, `.menu-left, .menu-right gap must be >= 12px, got ${lrGap}`);

  for (const sel of [
    ".menu-home-btn",
    ".menu-cmd-btn",
    ".menu-status-btn",
    ".menubar-music-toggle",
    ".menubar-music-trigger",
  ]) {
    const body = rule(css, sel);
    assert.ok(pxInline(body, sel) >= 16, `${sel} padding-inline must be >= 16px`);
    assert.match(body, /min-height:\s*44px;/, `${sel} must keep >= 44px target`);
  }
});

test("mobile .gon-header has >= 12px gap, >= 12px padding, and >= 16px button padding-inline through 320px", () => {
  const header = rule(css, ".gon-header");
  const gap = Number(header.match(/gap:\s*(\d+)px;/)?.[1] ?? 0);
  assert.ok(gap >= 12, `.gon-header gap must be >= 12px, got ${gap}`);
  assert.match(header, /padding-top:\s*max\(12px,\s*env\(safe-area-inset-top\)\);/);
  assert.match(header, /padding-bottom:\s*12px;/);
  assert.ok(pxInline(header, ".gon-header") >= 16, ".gon-header padding-inline must be >= 16px");

  const actions = rule(css, ".gon-header-actions");
  assert.ok(Number(actions.match(/gap:\s*(\d+)px;/)?.[1] ?? 0) >= 12);

  for (const sel of [".gon-ghost-btn", ".lime-chip-btn"]) {
    const body = rule(css, sel);
    assert.ok(pxInline(body, sel) >= 16, `${sel} padding-inline must be >= 16px`);
    assert.match(body, /min-height:\s*44px;/);
  }

  const small = mediaBlock(css, "@media (max-width: 380px)");
  assert.match(small, /\.gon-header\s*\{[^}]*padding-inline:\s*16px;[^}]*gap:\s*12px;/);
  assert.match(small, /\.gon-ghost-btn\s*\{[^}]*min-height:\s*44px;[^}]*padding-inline:\s*16px;/);
  assert.match(small, /\.gon-header \.lime-chip-btn\s*\{[^}]*min-height:\s*44px;[^}]*padding-inline:\s*16px;/);

  assert.match(chat, /className="gon-header-brand"/);
  assert.match(chat, /className="gon-header-actions"/);
});

test("contact window never restores open on load and nudge is engagement-gated, dismissible, and consent-aware", () => {
  assert.match(exp, /const forceClosed = id === "contact";/);
  assert.match(exp, /open: forceClosed \? false : !!w\.open/);
  assert.match(exp, /open: id === "contact" \? false : wins\[id\]\.open/);

  assert.match(exp, /const NUDGE_DISMISS_KEY = "marco-message-nudge-dismissed";/);
  assert.match(exp, /sessionStorage\.getItem\(NUDGE_DISMISS_KEY\)/);
  assert.match(exp, /sessionStorage\.setItem\(NUDGE_DISMISS_KEY,\s*"1"\)/);
  assert.match(exp, /setTimeout\(\(\) => setNudgeMinElapsed\(true\),\s*20_000\)/);
  assert.match(exp, /setTimeout\(\(\) => setNudgeEngaged\(true\),\s*45_000\)/);
  assert.match(exp, /dataset\.consentBanner === "visible"/);
  assert.match(exp, /!consentVisible/);
  assert.match(exp, /!wins\.contact\.open/);

  const closeBtn = rule(css, ".message-nudge-close");
  assert.match(closeBtn, /width:\s*44px;/);
  assert.match(closeBtn, /height:\s*44px;/);

  const reduced = mediaBlock(css, "@media (prefers-reduced-motion: reduce)");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.message-nudge\s*\{\s*animation:\s*none;/);
  assert.ok(reduced.length > 0);

  const mobile = mediaBlock(css, "@media (max-width: 767px)");
  assert.match(css, /@media \(max-width: 767px\)\s*\{\s*\.message-nudge\s*\{\s*display:\s*none;/);
  assert.ok(mobile.length > 0);
});

test("Demo Drive Hub Notion readMoreHref is typed, set only on demo-drive-hub, and rendered safely", () => {
  const notionUrl = "https://crimson-surgeon-4c9.notion.site/The-Demo-Drive-Hub-28dc2787689780abbd0dda2d88ff91c4";

  assert.match(projects, /readMoreHref\?:\s*string;/);
  assert.match(projects, /readMoreLabel\?:\s*string;/);

  const hrefAssignments = projects.match(/readMoreHref:\s*"/g) ?? [];
  assert.equal(hrefAssignments.length, 1, "readMoreHref must be set only on demo-drive-hub");
  assert.ok(projects.includes(`readMoreHref: "${notionUrl}"`), "demo-drive-hub must link the Notion case study");

  const ddhStart = projects.indexOf('slug: "demo-drive-hub"');
  const ddhEnd = projects.indexOf('slug: "virtual-office"', ddhStart);
  assert.ok(ddhStart >= 0 && ddhEnd > ddhStart, "missing demo-drive-hub block");
  const ddhBlock = projects.slice(ddhStart, ddhEnd);
  for (const name of ["Tesla", "FedEx", "Intertek", "KPMG", "Innovations Design Group"]) {
    assert.ok(!ddhBlock.includes(name), `demo-drive-hub must not contain employer name ${name}`);
  }

  assert.match(caseView, /project\.readMoreHref[\s\S]*?target="_blank"[\s\S]*?rel="noopener noreferrer"/);
  assert.match(exp, /flagshipProject\.readMoreHref[\s\S]*?target="_blank"[\s\S]*?rel="noopener noreferrer"/);
});

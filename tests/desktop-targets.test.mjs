// Desktop, tablet, and 320px interactive target gates (PR #29 residuals).
// Plain node:test plus fs reads, no extra dependencies.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

const css = read("app/globals.css");
const win = read("components/DesktopWindow.tsx");
const chat = read("components/Chat.tsx");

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

test("menu bar and DesktopWindow MENU constant are 56px with >= 44px targets", () => {
  assert.match(rule(css, ".mac-menu"), /height:\s*56px;/);
  assert.match(win, /const MENU = 56;/);

  for (const sel of [".menu-home-btn", ".menu-cmd-btn", ".menu-status-btn", ".menubar-music-trigger"]) {
    assert.match(rule(css, sel), /min-height:\s*44px;/, `${sel} must be >= 44px tall`);
  }

  const toggle = rule(css, ".menubar-music-toggle");
  assert.match(toggle, /min-width:\s*54px;/);
  assert.match(toggle, /min-height:\s*44px;/);
  assert.match(toggle, /background:\s*transparent;/);
  assert.ok(!/\.menubar-music-toggle\s+svg\s*\{/.test(css), "menubar music toggle must be text-only with no svg icon rule");

  const pill = rule(css, ".menubar-music-pill");
  assert.match(pill, /gap:\s*8px;/);

  assert.match(rule(css, ".menubar-music-placeholder"), /height:\s*44px;/);
  assert.match(rule(css, ".menubar-music-popover"), /top:\s*58px;/);
});

test("stage toggle, studio wall, and bento controls stay >= 44px even at receded scale", () => {
  assert.match(rule(css, ".stage-toggle-wrap"), /top:\s*64px;/);
  assert.match(rule(css, ".stage-toggle-btn"), /width:\s*136px;/);
  assert.match(rule(css, ".stage-toggle-btn"), /height:\s*48px;/);
  assert.match(rule(css, ".stage-toggle-btn"), /min-height:\s*48px;/);
  assert.doesNotMatch(rule(css, ".stage-toggle-btn.is-stage-hidden"), /min-height|padding|width|height/);
  assert.match(rule(css, ".studio-wall"), /inset:\s*120px 24px 104px 24px;/);

  for (const sel of [".bento-primary-btn", ".bento-secondary-btn", ".bento-card-link", ".studio-note-next"]) {
    assert.match(rule(css, sel), /min-height:\s*48px;/, `${sel} must be >= 48px tall`);
  }

  const socials = rule(css, ".bento-socials");
  const gapMatch = socials.match(/gap:\s*(\d+)px;/);
  assert.ok(gapMatch && Number(gapMatch[1]) >= 6, ".bento-socials gap must be >= 6px");

  const socialLink = rule(css, ".bento-socials a");
  const wMatch = socialLink.match(/width:\s*(\d+)px;/);
  const hMatch = socialLink.match(/height:\s*(\d+)px;/);
  assert.ok(wMatch && Number(wMatch[1]) >= 46, ".bento-socials a width must be >= 46px");
  assert.ok(hMatch && Number(hMatch[1]) >= 46, ".bento-socials a height must be >= 46px");

  for (const sel of [".project-live-pill", ".bento-ghost-link", ".bento-offer-sample a"]) {
    assert.match(rule(css, sel), /min-height:\s*46px;/, `${sel} must be >= 46px tall`);
  }
});

test("windows, projects, Gon chat, music player, and Jump palette meet >= 44px targets", () => {
  assert.match(rule(css, ".desk-window-titlebar"), /height:\s*52px;/);
  assert.match(rule(css, ".window-controls"), /gap:\s*8px;/);
  assert.match(rule(css, ".window-controls"), /margin-left:\s*14px;/);

  const winCtrl = rule(css, ".window-ctrl");
  assert.match(winCtrl, /width:\s*44px;/);
  assert.match(winCtrl, /height:\s*44px;/);
  assert.match(rule(css, ".window-ctrl span"), /width:\s*14px;/);

  const arrow = rule(css, ".project-arrow");
  assert.match(arrow, /width:\s*44px;/);
  assert.match(arrow, /height:\s*44px;/);

  assert.match(rule(css, ".suggest-chip"), /min-height:\s*44px;/);
  assert.match(rule(css, ".gon-ghost-btn"), /min-height:\s*44px;/);

  for (const sel of [".music-ctrl", ".music-play", ".music-meta a", '.music-player input[type="range"]']) {
    assert.match(rule(css, sel), /min-height:\s*44px;/, `${sel} must be >= 44px tall`);
  }
  assert.match(rule(css, ".music-volume-btn"), /width:\s*44px;/);
  assert.match(rule(css, ".music-list button"), /min-height:\s*48px;/);

  assert.match(rule(css, ".cmd-input-row input"), /min-height:\s*44px;/);
  const esc = rule(css, ".cmd-esc");
  assert.match(esc, /min-width:\s*44px;/);
  assert.match(esc, /min-height:\s*44px;/);
  assert.match(rule(css, ".cmd-item"), /min-height:\s*48px;/);
});

test("inline underline links, resume, offer nav/footer links, and neutral inset focus", () => {
  for (const sel of ["a.underline", ".resume-view a"]) {
    const body = rule(css, sel);
    assert.match(body, /display:\s*inline-flex;/, `${sel} must be inline-flex`);
    assert.match(body, /align-items:\s*center;/, `${sel} must center items`);
    assert.match(body, /min-height:\s*44px;/, `${sel} must be >= 44px tall`);
    assert.match(body, /min-width:\s*44px;/, `${sel} must be >= 44px wide`);
  }

  assert.match(rule(css, ".resume-print-btn"), /min-height:\s*48px;/);

  const opNav = css.match(/\.op-nav-back,\s*\.op-nav-link\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.match(opNav, /min-width:\s*44px;/);
  assert.match(opNav, /padding-inline:/);

  const opFooterLink = rule(css, ".op-footer-links a");
  assert.match(opFooterLink, /min-width:\s*44px;/);
  assert.match(opFooterLink, /padding-inline:/);

  const baseFocus = rule(css, ":focus-visible");
  assert.match(baseFocus, /outline-offset:\s*-3px;/);
  assert.ok(!baseFocus.includes("var(--accent-text)"), "base :focus-visible must be neutral, not accent");
});

test("tablet 768-1024 uses deliberate OS sheets and clears dock and consent banner", () => {
  const tablet = mediaBlock(css, "@media (min-width: 768px) and (max-width: 1024px)");
  const sheet = tablet.match(/\.desk-window,\s*\.desk-window\.is-maximized\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.match(sheet, /left:\s*12px\s*!important;/);
  assert.match(sheet, /right:\s*12px\s*!important;/);
  assert.match(sheet, /top:\s*64px\s*!important;/);
  assert.match(sheet, /bottom:\s*104px\s*!important;/);
  assert.match(sheet, /width:\s*auto\s*!important;/);
  assert.match(sheet, /height:\s*auto\s*!important;/);
  assert.match(sheet, /min-width:\s*0;/);
  assert.match(sheet, /border-radius:\s*20px;/);

  assert.match(tablet, /\.desk-resize\s*\{\s*display:\s*none;\s*\}/);
  assert.match(tablet, /cursor:\s*default;/);
  assert.match(tablet, /\.dock-slot\s*\{\s*min-width:\s*60px;\s*\}/);
  assert.match(tablet, /\.studio-wall\s*\{[^}]*inset:\s*120px 16px 104px 16px;/);
  assert.match(tablet, /\.consent-banner\s*\{[^}]*bottom:\s*calc\(108px \+ env\(safe-area-inset-bottom\)\);/);
  assert.match(win, /matchMedia\("\(min-width: 768px\) and \(max-width: 1024px\)"\)\.matches/);
});

test("320px theme toggle stays visible and subtitle hides cleanly", () => {
  assert.ok(
    !/\.gon-header\s+\.gon-ghost-btn\s*\{\s*display:\s*none;?\s*\}/.test(css),
    ".gon-header .gon-ghost-btn must never be hidden at 320px",
  );
  const small = mediaBlock(css, "@media (max-width: 380px)");
  assert.match(small, /\.gon-header-sub\s*\{\s*display:\s*none;\s*\}/);
  assert.match(small, /\.gon-avatar\s*\{[^}]*width:\s*36px;/);
  assert.match(small, /\.gon-ghost-btn\s*\{[^}]*min-height:\s*44px;[^}]*min-width:\s*52px;/);
  assert.match(chat, /gon-header-sub/);
});

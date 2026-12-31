import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DESKTOP_VIEW_WIDTH,
  desktopViewportContent,
  resolveViewMode,
} from "../lib/viewMode.mjs";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const shell = readFileSync(new URL("../components/PortfolioShell.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("view mode: param wins, stored desktop holds, default mobile", () => {
  assert.equal(resolveViewMode("?view=desktop", null), "desktop");
  assert.equal(resolveViewMode("?view=mobile", "desktop"), "mobile");
  assert.equal(resolveViewMode("", "desktop"), "desktop");
  assert.equal(resolveViewMode("", null), "mobile");
  assert.equal(resolveViewMode("?view=banana", null), "mobile");
});

test("desktop viewport is true 1280 layout, fit-scaled, zoomable", () => {
  assert.equal(DESKTOP_VIEW_WIDTH, 1280);
  const content = desktopViewportContent(390);
  assert.match(content, /width=1280/);
  assert.match(content, /initial-scale=0\.3047/);
  assert.match(content, /user-scalable=yes/);
  assert.doesNotMatch(content, /user-scalable=no/);
});

test("Everything offers Desktop version under Appearance, Mobile version back", () => {
  const appearance = chat.indexOf("<span>Appearance</span>");
  const desktopRow = chat.indexOf('"Mobile version" : "Desktop version"');
  assert.ok(appearance > 0 && desktopRow > appearance, "row sits underneath Appearance");
  assert.match(chat, /switchViewMode\(forcedDesktop \? "mobile" : "desktop"\)/);
  assert.match(chat, /sessionStorage\.setItem\(VIEW_MODE_KEY, mode\)/);
  // Hidden on real desktop/tablet Gon windows; shown on mobile and
  // inside forced desktop so nobody is trapped.
  assert.match(chat, /\(!desktopFrame \|\| forcedDesktop\)/);
});

test("shell forces desktop only on small screens, with CSS fallback", () => {
  assert.match(shell, /mode === "desktop" && window\.screen\.width <= 767/);
  assert.match(shell, /desktopViewportContent\(window\.screen\.width\)/);
  assert.match(shell, /isMobile && !desktopVersion/);
  assert.match(css, /html\[data-view-mode="desktop"\] \.desktop \{ display: block; \}/);
});

test("forced desktop shows visible Mobile version return button", () => {
  assert.match(shell, /className="mobile-version-return"/);
  assert.match(shell, /desktopVersion && \(/);
  assert.match(shell, /sessionStorage\.setItem\(VIEW_MODE_KEY, "mobile"\)/);
  assert.match(shell, /url\.searchParams\.set\("view", "mobile"\)/);
  assert.match(css, /\.mobile-version-return \{/);
});

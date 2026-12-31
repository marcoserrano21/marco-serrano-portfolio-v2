import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LOADER_RESTART_KEY } from "../lib/viewMode.mjs";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const shell = readFileSync(new URL("../components/PortfolioShell.tsx", import.meta.url), "utf8");
const loader = readFileSync(new URL("../components/MobileLoader.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("Mobile version restarts loader, conversation retained", () => {
  assert.equal(LOADER_RESTART_KEY, "marco-loader-restart-v1");
  assert.match(shell, /sessionStorage\.setItem\(LOADER_RESTART_KEY, "1"\)/);
  assert.match(chat, /if \(mode === "mobile"\) sessionStorage\.setItem\(LOADER_RESTART_KEY, "1"\)/);
  assert.match(chat, /persistRef\.current\(\);/);
  assert.match(loader, /restartLoader = sessionStorage\.getItem\(LOADER_RESTART_KEY\) === "1"/);
  assert.match(loader, /sessionStorage\.removeItem\(LOADER_RESTART_KEY\)/);
  assert.match(loader, /!restartLoader && nav\?\.type !== "reload"/);
});

test("smarter answers optional: exit button, hides after 5 seconds", () => {
  assert.match(chat, /setTimeout\(\(\) => setAiChipVisible\(false\), 5000\)/);
  assert.match(chat, /className="smart-answers-exit"/);
  assert.match(chat, /aria-label="Dismiss smarter answers offer"/);
  assert.match(chat, /gon-smart-answers-dismissed-v1/);
  assert.match(chat, /aiChipVisible && \(aiStatus === "downloadable"/);
  assert.match(css, /\.smart-answers-exit \{/);
  assert.match(css, /width: 44px;\s+height: 44px;/);
});

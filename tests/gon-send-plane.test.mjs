import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("Gon Send becomes sprout paper-plane pill once visitor types", () => {
  assert.match(chat, /gon-send-btn/);
  assert.match(chat, /text\.trim\(\) \? "is-ready"/);
  assert.match(chat, /gon-send-plane/);
  assert.match(css, /\.gon-send-btn\.is-ready\s*\{[^}]*background:\s*var\(--accent-bg\);[^}]*color:\s*var\(--accent-ink\);/);
  assert.match(css, /\.gon-send-btn\.is-ready \.gon-send-plane\s*\{[^}]*width:\s*18px;[^}]*opacity:\s*1;/);
});

test('Send ready color is portfolio accent, never foreign teal', () => {
  assert.doesNotMatch(css, /#177e87/i);
});

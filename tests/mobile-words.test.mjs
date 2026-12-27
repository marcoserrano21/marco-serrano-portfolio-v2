import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("mobile Gon turns are short with full text behind disclosure", () => {
  assert.match(chat, /I'm Gon\. Marco builds websites that win bookings\./);
  assert.match(chat, /Eight projects\. Tap one\./);
  assert.match(chat, /More detail/);
  assert.match(chat, /desktopFrame \? state\.turns : state\.turns\.map\(mobileTurn\)/);
  // Duplicate suggestion chips stay off mobile; choices carry the actions.
  assert.match(chat, /desktopFrame && showSuggestions/);
  assert.match(chat, /"Ask Gon"/);
  assert.match(css, /\.gon-more summary/);
  assert.match(css, /-webkit-line-clamp: 2/);
});

test("mobile short copy stays under a word budget", () => {
  const block = chat.slice(chat.indexOf("const mobileShort"), chat.indexOf("const mobileChoiceLabels"));
  const texts = [...block.matchAll(/text: (?:"([^"]+)"|`([^`]+)`)/g)].map((m) => m[1] ?? m[2]);
  assert.ok(texts.length >= 10);
  for (const text of texts) {
    const words = text.replace(/\$\{[^}]+\}/g, "X").split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 14, `mobile bubble too long (${words} words): ${text}`);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const chat = readFileSync(new URL("../components/Chat.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const conv = readFileSync(new URL("../content/conversation.ts", import.meta.url), "utf8");

test("mobile Gon opener hook stays short while personal, about, and services show in full", () => {
  assert.match(chat, /Yo, welcome in\. I am Gon\./);
  assert.match(chat, /Quick one: when did a website last make booking easy\?/);
  assert.match(chat, /Eight projects\. Which problem looks familiar\?/);
  assert.match(chat, /desktopFrame \? state\.turns : state\.turns\.map\(mobileTurn\)/);

  const block = chat.slice(chat.indexOf("const mobileShort"), chat.indexOf("const mobileChoiceLabels"));
  assert.ok(!/\bpersonal:\s*\{/.test(block), "personal must not be shadowed in mobileShort");
  assert.ok(!/\babout:\s*\{/.test(block), "about must not be shadowed in mobileShort");
  assert.ok(!/\bservices:\s*\{/.test(block), "services must not be shadowed in mobileShort");

  // Full personal detail exists in conversation.ts and is not truncated on mobile.
  for (const fact of ["Orlando, Florida", "girlfriend", "Penny", "Pixel", "Spock", "Hunter x Hunter", "yes, that is why I am Gon", "Filipino food", "Hawai'i", "Philippines", "California", "2021", "Serrano Signal"]) {
    assert.ok(conv.includes(fact), `personal conversation missing ${fact}`);
  }
  assert.ok(!chat.includes("words.length > 42"), "typed mobile answers must not be truncated behind More");

  // mobileShort utility nodes must not emit hidden duplicate mobileMore text.
  const shortBranch = chat.slice(chat.indexOf("if (short) {"), chat.indexOf("// Project nodes:"));
  assert.match(shortBranch, /mobileMore:\s*undefined/);

  // Suggestions live in the choice sheet only (no composer chip row on desktop or mobile).
  assert.ok(!chat.includes("composerChips"), "Chat.tsx must not render composerChips");
  assert.ok(!chat.includes("suggest-row"), "Chat.tsx must not render the composer suggest-row");
  assert.match(chat, /"Ask Gon"/);
  assert.match(css, /\.gon-more summary/);
  assert.match(css, /-webkit-line-clamp: 2/);
});

test("mobile short copy stays under a word budget", () => {
  const block = chat.slice(chat.indexOf("const mobileShort"), chat.indexOf("const mobileChoiceLabels"));
  const texts = [...block.matchAll(/text: (?:"([^"]+)"|`([^`]+)`)/g)].map((m) => m[1] ?? m[2]);
  assert.ok(texts.length >= 7);
  for (const text of texts) {
    const words = text.replace(/\$\{[^}]+\}/g, "X").split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 14, `mobile bubble too long (${words} words): ${text}`);
  }
});

test("Ask Gon composer box is full tap target with 16px input and neutral inset focus", () => {
  assert.match(chat, /onPointerDown=\{focusComposerFromBox\}/);
  assert.match(chat, /onClick=\{focusComposerFromBox\}/);
  assert.match(chat, /composerInputRef\.current\?\.focus\(\)/);

  const barRule = css.match(/\.composer-bar\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(barRule, /min-height:\s*52px/);
  assert.match(barRule, /cursor:\s*text/);
  assert.match(barRule, /border-radius:\s*0/);

  const barBeforeRule = css.match(/\.composer-bar::before\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(barBeforeRule, /border-radius:\s*22px/);
  assert.match(barBeforeRule, /pointer-events:\s*none/);

  const formTag = chat.match(/<form[\s\S]*?composer-bar[\s\S]*?>/)?.[0] ?? "";
  assert.ok(formTag.length > 0, "missing composer-bar form");
  assert.ok(!/\brounded-/.test(formTag), "composer form hit box must not carry rounded-* class");

  const barFocusRule = css.match(/\.composer-bar:focus-within\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(barFocusRule, /outline:\s*none/);
  assert.ok(!/accent/.test(barFocusRule), "composer wrapper must not show lime focus-within ring");

  const inputRule = css.match(/\.composer-input\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(inputRule, /font-size:\s*16px/);

  const inputFocusRule = css.match(/\.composer-input:focus,\s*\.composer-input:focus-visible\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(inputFocusRule, /outline:\s*2px solid var\(--app-text\)/);
  assert.match(inputFocusRule, /outline-offset:\s*-3px/);
});

test("consent banner stays compact on mobile while clearing composer, AI chip, and keeping tap targets", () => {
  const banner = readFileSync(new URL("../components/ConsentBanner.tsx", import.meta.url), "utf8");
  const actionsBlock = banner.match(/<div className="consent-banner-actions">[\s\S]*?<\/div>/)?.[0] ?? "";
  assert.match(actionsBlock, /className="consent-banner-privacy" href="\/privacy\/"/);
  assert.match(actionsBlock, /className="consent-banner-decline"/);
  assert.match(actionsBlock, /className="consent-banner-accept"/);

  const bannerStart = css.indexOf("/* Analytics consent banner:");
  const bannerEnd = css.indexOf("/* Privacy page consent reset:");
  assert.ok(bannerStart >= 0 && bannerEnd > bannerStart, "missing consent banner CSS block");
  const bannerCss = css.slice(bannerStart, bannerEnd);

  const privacyRule = bannerCss.match(/\.consent-banner-privacy\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(privacyRule, /min-height:\s*44px/);

  const actionsBtnRule = bannerCss.match(/\.consent-banner-accept,\s*\.consent-banner-decline\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(actionsBtnRule, /min-height:\s*48px/);

  const mobileBlock = bannerCss.slice(bannerCss.indexOf("@media (max-width: 767px)"));
  const mobileBannerRule = mobileBlock.match(/\.consent-banner\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(mobileBannerRule, /bottom:\s*calc\(12px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(mobileBannerRule, /padding:\s*12px 14px/);
  assert.match(mobileBannerRule, /gap:\s*8px/);
  assert.match(mobileBlock, /html\[data-gon-ai-chip="1"\]:has\(\.composer-dock\) \.consent-banner\s*\{[^}]*bottom:\s*calc\(142px \+ env\(safe-area-inset-bottom\)\)/);
});

// P2: Deep Forest icons, bounded token split, returning-visitor
// personalization, form cooldowns, perf budgets. Dec 29 2026.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Q9_OPTIONS } from "../lib/applicationSchema.mjs";
import {
  applyPrefillForDoor,
  canPersistVisitor,
  nextVisitorState,
  parseVisitorState,
  returningGreeting,
  SERVICE_DOORS,
} from "../lib/personalization.mjs";
import { BUDGETS, checkBudgets } from "../scripts/perf-budget.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("P2 tokens: split file imported first, Deep Forest brand tokens present", () => {
  const globals = read("app/globals.css");
  assert.match(globals, /^@import "tailwindcss";\n@import "\.\/tokens\.css";/);
  const tokens = read("app/tokens.css");
  for (const token of [
    "--brand-forest: #10231B",
    "--brand-sprout: #D8F3A5",
    "--brand-cream: #F7F6F3",
    "--radius-pill: 999px",
    "--target-min: 48px",
    "--focus-ring: inset 0 0 0 2px currentColor",
    'html[data-palette="deep-forest"]',
    "--wave-bg:",
  ]) {
    assert.ok(tokens.includes(token), token);
  }
  // Token blocks moved out of the monolith; component CSS stayed.
  assert.ok(!globals.includes("--wave-particle:"), "wave tokens live in tokens.css");
  assert.match(globals, /\.choice-row \{ min-height: 48px/);
});

test("P2 icons: Deep Forest mark consistent across favicon, header, OG, manifest", () => {
  const geometry = "M6 25V7h4.6L16 15.8 21.4 7H26v18h-4.4V14.4l-4.1 6.8h-3l-4.1-6.8V25H6Z";
  for (const src of [read("public/favicon.svg"), read("components/BrandMark.tsx")]) {
    assert.ok(src.includes(geometry), "same M geometry, recolor only");
    assert.ok(src.includes('fill="#10231B"'), "forest tile");
    assert.ok(src.includes('fill="#D8F3A5"'), "sprout M");
    assert.ok(!src.includes("#c8f531"), "no lime left in the mark");
  }
  const og = read("public/og.svg");
  assert.ok(og.includes('fill="#10231B"') && og.includes('fill="#D8F3A5"') && og.includes('fill="#F7F6F3"'));
  assert.ok(!og.includes("#c8f531"));
  const manifest = read("app/manifest.ts");
  assert.match(manifest, /background_color: "#F7F6F3"/);
  assert.match(manifest, /theme_color: "#10231B"/);
  assert.match(manifest, /\/icon-192\.png/);
  assert.match(manifest, /\/apple-touch-icon\.png/);
  for (const src of [read("public/apply/favicon.svg"), read("public/apply/serrano-signal-mark.svg")]) {
    assert.ok(src.includes('fill="#10231B"'), "signal mark on forest tile");
    assert.ok(src.includes('stroke="#D8F3A5"'), "sprout signal stroke");
    assert.ok(!src.includes("#D85A38"), "terracotta retired");
  }
  const generator = read("scripts/generate-brand-icons.mjs");
  assert.match(generator, /0x10, 0x23, 0x1b/);
  assert.match(generator, /0xd8, 0xf3, 0xa5/);
});

test("P2 personalization: non-PII only, allowlists, declined consent never persists", () => {
  assert.equal(canPersistVisitor("declined", false), false);
  assert.equal(canPersistVisitor("accepted", true), false);
  assert.equal(canPersistVisitor(null, true), false);
  assert.equal(canPersistVisitor("accepted", false), true);
  assert.equal(canPersistVisitor(null, false), true);

  // Hostile or PII-shaped stored values are dropped, never echoed.
  const parsed = parseVisitorState(
    JSON.stringify({
      visited: true,
      lastTopic: "websites",
      serviceDoor: "marketing",
      name: "Jordan Rivera",
      email: "jordan@example.com",
      phone: "4075550248",
    }),
  );
  assert.deepEqual(parsed, { v: 1, visited: true, lastTopic: "websites", serviceDoor: "marketing" });
  assert.equal(parseVisitorState("not json"), null);
  assert.equal(parseVisitorState(JSON.stringify({ visited: false })), null);
  assert.deepEqual(
    parseVisitorState(JSON.stringify({ visited: true, lastTopic: "cost", serviceDoor: "evil" })),
    { v: 1, visited: true },
  );

  const next = nextVisitorState(null, { lastTopic: "analytics", serviceDoor: "analytics" });
  assert.deepEqual(next, { v: 1, visited: true, lastTopic: "analytics", serviceDoor: "analytics" });
  assert.deepEqual(nextVisitorState(next, { lastTopic: "cost" }), next);
});

test("Gon returning greeting: pre-P2 welcome-back wording, no last-time recap (Marco Dec 29)", () => {
  assert.equal(returningGreeting(null), null);
  assert.equal(returningGreeting({ v: 1, visited: false }), null);
  const expected = {
    messages: ["Hey, welcome back!", "I'll help you get to know Marco.", "Websites, marketing, and AI tools for people ready to grow. What sounds good?"],
    choices: [
      { label: "Who is Marco?", next: "personal" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  };
  for (const door of SERVICE_DOORS) {
    assert.deepEqual(
      returningGreeting({ v: 1, visited: true, serviceDoor: door, lastTopic: door }),
      expected,
    );
  }
  assert.deepEqual(returningGreeting({ v: 1, visited: true }), expected);
  const personalization = read("lib/personalization.mjs");
  assert.doesNotMatch(personalization, /Last time you looked at|kept the door open/);
});

test("P2 Apply prefill: door maps inside Q9 options, clearable, consent gated", () => {
  for (const door of SERVICE_DOORS) {
    assert.ok(Q9_OPTIONS.includes(applyPrefillForDoor(door)), door);
  }
  assert.equal(applyPrefillForDoor("nope"), null);
  const apply = read("app/apply/ApplyFlow.tsx");
  assert.match(apply, /Clear saved choice/);
  assert.match(apply, /canPersistVisitor\(readAnalyticsConsent\(\), privacyBlocked\(\)\)/);
  assert.match(apply, /removeItem\(VISITOR_STORAGE_KEY\)/);
  const chat = read("components/Chat.tsx");
  assert.match(chat, /returningGreeting\(visitor\)/);
  assert.match(chat, /rememberVisitor/);
  const banner = read("components/ConsentBanner.tsx");
  assert.match(banner, /removeItem\(VISITOR_STORAGE_KEY\)/);
  assert.match(read("app/privacy/page.tsx"), /Remembered choices on this device/);
});

test("P2 form cooldowns: client guards present, server rules documented", () => {
  assert.match(read("components/ContactForm.tsx"), /sendingRef/);
  assert.match(read("components/ContactForm.tsx"), /30_000/);
  assert.match(read("app/apply/ApplyFlow.tsx"), /submitGuardRef/);
  assert.match(read("app/apply/ApplyFlow.tsx"), /submitCooldown/);
  const doc = read("docs/FORM-SECURITY-VERIFICATION.md");
  assert.match(doc, /gonKnowledge\.ts/);
  assert.match(doc, /Marco must name the file/);
});

test("P2 perf budgets: script budgets are finite and checkable", () => {
  for (const value of Object.values(BUDGETS)) {
    assert.ok(Number.isFinite(value) && value > 0);
  }
  const rows = checkBudgets({
    homeHtmlBytes: 1,
    applyHtmlBytes: 1,
    totalJsGzipBytes: 1,
    totalCssGzipBytes: 1,
    largestChunk: { file: "x.js", bytes: 1 },
    largestImage: { file: "x.webp", bytes: 20000 },
    ogImageBytes: 20000,
  });
  assert.ok(rows.every((row) => row.ok));
  const over = checkBudgets({
    homeHtmlBytes: BUDGETS.homeHtmlBytes + 1,
    applyHtmlBytes: 1,
    totalJsGzipBytes: 1,
    totalCssGzipBytes: 1,
    largestChunk: { file: "x.js", bytes: 1 },
    largestImage: { file: "x.webp", bytes: 20000 },
    ogImageBytes: 20000,
  });
  assert.equal(over.find((row) => row.label === "home HTML").ok, false);
  const doc = read("docs/PERFORMANCE-AND-MONITORING.md");
  assert.match(doc, /field data unavailable/i);
  assert.match(doc, /Marco approves before any signup/);
  assert.match(doc, /marco-serrano-2/);
  assert.match(doc, /Resend API key rotation/);
});

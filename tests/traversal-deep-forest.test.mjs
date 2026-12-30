import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { composeGonAnswer, detectExistingToolIntent, extractQuerySignals } from "../lib/gonCompose.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("typed Gon intents route to relevant chunks (traversal Dec 29)", () => {
  const cases = [
    ["I already use Fresha for booking, can you help?", "offer-platform"],
    ["Do you do white-label overflow demos for agencies?", "offer-overflow"],
    ["Marketing for creators who sell handmade goods?", "offer-creator-marketing"],
    ["What is Marco studying?", "coursework-overview"],
    ["How do I start working with Marco?", "offer-start"],
    ["What job does Marco want after graduation?", "personal-target-role"],
  ];
  for (const [q, id] of cases) {
    assert.ok(extractQuerySignals(q).boostIds.includes(id), `${q} -> ${id}`);
  }
  const corpus = read("lib/gonCorpus.ts");
  assert.match(corpus, /Keep your current setup if it works/);
  assert.doesNotMatch(corpus, /Keep Fresha/);
  assert.match(corpus, /href: "\/apply\/"/);
});

test("Gon answers any existing tool wording, known or unknown (Marco Dec 29)", () => {
  const cases = [
    ["I already use Fresha for booking, can you help?", "Fresha", "booking"],
    ["We use Square for appointments", "Square", "booking"],
    ["Our bookings are on Booksy", "Booksy", "booking"],
    ["Do you work with Vagaro?", "Vagaro", "booking"],
    ["Classes run on Momence", "Momence", "booking"],
    ["I use Calendly already", "Calendly", "booking"],
    ["We sell on Shopify, can Marco help?", "Shopify", "commerce"],
    ["My site is on Wix", "Wix", "website"],
    ["Payments through Clover", "Clover", "commerce"],
    ["We use BlorpBook for booking", "BlorpBook", "booking"],
    ["we use booklytic for appointments", "booklytic", "booking"],
    ["Punchpass handles our classes", "Punchpass", "booking"],
    ["Should I switch from GlossGenius?", "GlossGenius", "booking"],
    ["Do you integrate with Zapier?", "Zapier", "general"],
    ["Etsy is what we use to sell", "Etsy", "commerce"],
    ["We already have a booking system", null, "booking"],
    ["We already have a website, why Marco?", null, "website"],
  ];
  for (const [q, tool, domain] of cases) {
    const intent = detectExistingToolIntent(q);
    assert.ok(intent, q);
    assert.equal(intent.tool, tool, q);
    assert.equal(intent.domain, domain, q);
    const answer = composeGonAnswer(q, []);
    const text = answer.messages.filter((m) => m.kind === "text").map((m) => m.text).join(" ");
    assert.match(text, new RegExp(`Keep ${tool ?? "your current setup"}`), q);
    if (tool !== "Fresha") assert.doesNotMatch(text, /Fresha/, q);
    assert.ok(answer.messages.length <= 3, q);
    assert.deepEqual(answer.choices.map((c) => c.label),
      ["What do I get first?", "What does it cost?", "Show me proof"], q);
  }
  // Not the visitor's tool: no false hijack.
  assert.equal(detectExistingToolIntent("What tools does Marco use?"), null);
  assert.equal(detectExistingToolIntent("Who is Marco?"), null);
  assert.equal(detectExistingToolIntent("How much does Discovery cost?"), null);
});

test("Deep Forest is default palette, 60/30/10 tokens present", () => {
  const css = read("app/tokens.css") + read("app/globals.css");
  assert.match(css, /html\[data-palette="deep-forest"\]/);
  for (const hex of ["#F7F6F3", "#10231B", "#D8F3A5"]) assert.ok(css.includes(hex), hex);
  assert.match(read("app/layout.tsx"), /"deep-forest"/);
  // Legacy saves (palette: null from the old toggle) must migrate to the
  // Deep Forest default; only paletteVersion 2 choices are honored.
  const theme = read("lib/theme.ts");
  assert.match(theme, /PALETTE_VERSION = 2/);
  assert.match(theme, /saved\.paletteVersion === PALETTE_VERSION/);
  assert.match(theme, /return DEFAULT_PALETTE/);
  assert.doesNotMatch(theme, /saved\.palette === null \? null : "deep-forest"/);
  assert.match(read("app/layout.tsx"), /saved\.paletteVersion === 2/);
  // The light/dark toggle must never clear the palette again.
  const toggle = theme.slice(theme.indexOf("export function toggleTheme"));
  assert.doesNotMatch(toggle.slice(0, toggle.indexOf("}")), /applyPalette/);
  // Dark toggle must visibly flip Deep Forest: a dark variant with
  // higher specificity than the light palette block (Marco Dec 29,
  // toggle changed data-theme but tokens stayed cream).
  const tokens = read("app/tokens.css");
  assert.match(tokens, /html\[data-theme="dark"\]\[data-palette="deep-forest"\] \{[^}]*color-scheme: dark;[^}]*--bg: #08150F;[^}]*--text: #F7F6F3;/s);
  assert.ok(tokens.indexOf('html[data-theme="dark"][data-palette="deep-forest"]') > tokens.indexOf('html[data-palette="deep-forest"]'));
  assert.ok(!read("app/apply/apply.css").includes("#d85a38"), "terracotta retired on Apply");
});

test("banner, Apply validation escape, clean hero footer, maker proof, plain AI chip", () => {
  const css = read("app/globals.css");
  assert.match(css, /data-consent-banner="visible"\] \.chat-scroll/);
  const apply = read("app/apply/ApplyFlow.tsx");
  assert.match(apply, /Prefer a call\?/);
  assert.match(apply, /apply-nav-error/);
  const desk = read("components/DesktopExperience.tsx");
  // Marco Dec 29: hero footer back to old uncrowded look, no owner-door pills.
  assert.ok(!desk.includes("owner-door"), "hero owner-door pills removed");
  assert.ok(!desk.includes("Business owner? Start here"));
  assert.ok(!desk.includes("flagshipProject.readMoreHref"));
  assert.match(read("app/proof/page.tsx"), /For makers and creators/);
  assert.match(read("components/Chat.tsx"), /Gon works fine without it/);
});

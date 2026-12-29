import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { extractQuerySignals } from "../lib/gonCompose.mjs";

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
  assert.match(corpus, /Keep Fresha if it works/);
  assert.match(corpus, /href: "\/apply\/"/);
});

test("Deep Forest is default palette, 60/30/10 tokens present", () => {
  const css = read("app/globals.css");
  assert.match(css, /html\[data-palette="deep-forest"\]/);
  for (const hex of ["#F7F6F3", "#10231B", "#D8F3A5"]) assert.ok(css.includes(hex), hex);
  assert.match(read("app/layout.tsx"), /"deep-forest"/);
  assert.match(read("lib/theme.ts"), /return saved\.palette === null \? null : "deep-forest"/);
  assert.ok(!read("app/apply/apply.css").includes("#d85a38"), "terracotta retired on Apply");
});

test("banner, Apply validation escape, owner door, maker proof, plain AI chip", () => {
  const css = read("app/globals.css");
  assert.match(css, /data-consent-banner="visible"\] \.chat-scroll/);
  const apply = read("app/apply/ApplyFlow.tsx");
  assert.match(apply, /Prefer a call\?/);
  assert.match(apply, /apply-nav-error/);
  const desk = read("components/DesktopExperience.tsx");
  assert.match(desk, /Business owner\? Start here/);
  assert.match(desk, /Ask Gon/);
  assert.ok(!desk.includes("flagshipProject.readMoreHref"));
  assert.match(read("app/proof/page.tsx"), /For makers and creators/);
  assert.match(read("components/Chat.tsx"), /Gon works fine without it/);
});

// Proposal v5.4 gates (canonical Dec 22, 2026): Marco runs client calls,
// recorded screen walkthrough language, Launch client-owned production
// scope guardrail, Care Plan terms, founding mentions trimmed, and banned
// stale language stays off the site.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

function walk(rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).flatMap((name) => {
    const child = join(rel, name);
    if (statSync(join(root, child)).isDirectory()) return walk(child);
    return /\.(ts|tsx|mjs)$/.test(name) ? [child] : [];
  });
}

const sourceFiles = ["app", "content", "components", "lib"].flatMap(walk);
const allSource = sourceFiles.map(read).join("\n");

test("v5.4 banned language: no Loom, no cancel anytime, no $2,000", () => {
  assert.ok(!/\bloom\b/i.test(allSource), "recording tool name must not appear");
  assert.ok(!/cancel anytime/i.test(allSource), "Care Plan cancels with 7 days notice");
  assert.ok(!allSource.includes("$2,000"), "unconfirmed add-on price stays off site");
  assert.ok(!/marketing strategy/i.test(allSource), "unconfirmed add-on stays off site");
});

test("v5.4 private studio domain never public (hello@ inbox excepted)", () => {
  const withoutInbox = allSource.replaceAll("hello@serranosignal.com", "");
  assert.ok(!withoutInbox.includes("serranosignal.com"), "private domain must not appear");
});

test("v5.4 no operator named client-facing; Marco runs the calls", () => {
  assert.ok(!/\bIggy\b/.test(allSource), "operator must not be named in site copy");
  assert.match(allSource, /Marco runs the kickoff, walkthrough, and close calls himself/);
  assert.match(allSource, /recorded screen walkthrough/);
});

test("v5.4 Launch scope guardrail and client-owned handoff", () => {
  for (const phrase of [
    "client-owned hosting",
    "domain connection",
    "source handoff",
    "one landing page (up to 8 sections) or an agreed small marketing site",
    "ecommerce, member areas, custom booking, backend work, and complex migrations are quoted separately",
  ]) {
    assert.ok(allSource.toLowerCase().includes(phrase.toLowerCase()), `missing: ${phrase}`);
  }
});

test("v5.4 Care Plan terms exact", () => {
  assert.match(allSource, /Care Plan is \$99\/month via Stripe Subscription/);
  assert.match(allSource, /cancel with 7 days notice/);
  assert.match(allSource, /self-manage for \$0/);
});

test("v5.4 prices unchanged", () => {
  const offer = read("content/offer.ts");
  for (const value of ["price: 600", "foundingPrice: 400", "price: 1500", "price: 900"]) {
    assert.ok(offer.includes(value), `offer.ts missing ${value}`);
  }
  assert.match(offer, /proposal v5\.4/);
});

test("v5.4 founding mentions trimmed to pricing places", () => {
  // Greeting, returning, fallback, stage tile, and case CTA kicker carry no
  // founding pitch; pricing surfaces keep the exact founding price line.
  const conversation = read("content/conversation.ts");
  assert.ok(!conversation.includes("Welcome back. Founding"), "returning node trimmed");
  assert.ok(!/Ask about Founding Client Discovery pricing/.test(conversation), "fallback trimmed");
  const stage = read("components/DesktopExperience.tsx");
  assert.ok(!stage.includes("founding clients"), "stage tile trimmed, stays minimal");
  assert.match(stage, /Marco runs the calls/);
  const view = read("components/CaseStudyView.tsx");
  assert.match(view, /Serrano Signal · Discovery/);
  assert.match(view, /Founding Client Discovery: \$400 \(regular \$600, first 3 clients\)/);
});

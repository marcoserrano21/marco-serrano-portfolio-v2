// Generalist services gate (Marco approved Dec 29, 2026).
// Serrano Signal is not a bookings-promise or salon-niche company.
// All doors obvious, booking one example, never the promise.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");
const INTRO = "Yo, I'm Marco, Filipino kid in Orlando. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online. Penny supervises.";
const BIO_SHORT = "Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow.";

test("approved services wording and six doors live in offer source", () => {
  const offer = read("content/offer.ts");
  assert.match(
    offer,
    /Yo, I'm Marco, Filipino kid in Orlando\. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online\. Penny supervises\. Also startups, creators, brands, and orgs\. Marco builds websites people actually finish using\. Pick the door you need\. Start small, see a working preview, then decide\./,
  );
  for (const door of [
    "Website build or redesign",
    "UI/UX and product",
    "Digital marketing",
    "Analytics and numbers",
    "Customer experience",
    "AI-assisted workflows",
  ]) {
    assert.ok(offer.includes(door), `missing door: ${door}`);
  }
  assert.ok(offer.includes(`intro: "${INTRO}"`));
  assert.ok(offer.includes(`bio: "${BIO_SHORT}"`));
  assert.match(offer, /freelancers, makers, small shops and brands, startups, and creators/);
  assert.doesNotMatch(offer, /turn lookers into bookings|local service businesses that take bookings/);
});

test("Gon and pages carry doors, no booking funnel identity", () => {
  const sources = {
    gon: read("content/conversation.ts"),
    corpus: read("lib/gonCorpus.ts"),
    orlando: read("app/orlando/page.tsx"),
    proof: read("app/proof/page.tsx"),
    promise: read("app/promise/page.tsx"),
    scorecard: read("app/scorecard/page.tsx"),
    apply: read("app/apply/ApplyFlow.tsx"),
  };
  for (const [name, source] of Object.entries(sources)) {
    assert.doesNotMatch(source, /turn lookers into bookings/, `${name} booking funnel line`);
    assert.doesNotMatch(source, /Orlando shops/, `${name} salon-shop framing`);
    assert.doesNotMatch(source, /loses calls and bookings/, `${name} booking-only help line`);
  }
  assert.match(sources.orlando, /serviceDoors\.map/);
  assert.match(sources.promise, /serviceDoors\.map/);
  assert.match(sources.scorecard, /servicesWording/);
  assert.ok(sources.apply.includes(BIO_SHORT));
  assert.ok(sources.gon.includes("Marco is a Filipino kid in Orlando, Florida."));
  assert.ok(!sources.gon.includes("Yo, I'm Marco"), "Gon never speaks as Marco");
  assert.match(sources.gon, /Booking is one example path\. Not the whole job, never a promise\./);
});

test("offer facts unchanged: prices, care plan, guarantee scope", () => {
  const offer = read("content/offer.ts");
  for (const fact of [
    "one small fix a month (no rollover)",
    "Cancel with 7 days notice",
    "do not pay the second half",
    "never rankings, traffic, bookings, or revenue",
    "$400 credit toward Design only if booked within 30 days after Discovery",
    "Missed-call text-back is a Launch add-on",
    "No reselling. No AI receptionist.",
  ]) {
    assert.ok(offer.includes(fact), `missing fact: ${fact}`);
  }
});

test("buttons match main stage fat pill geometry, not boxes", () => {
  const css = read("app/globals.css");
  const apply = read("app/apply/apply.css");
  for (const cls of [".op-btn", ".lime-btn", ".choice-row"]) {
    const block = css.slice(css.indexOf(cls + " {"), css.indexOf("}", css.indexOf(cls + " {")));
    assert.match(block, /border-radius: 999px/, cls);
    assert.match(block, /min-height: 48px/, cls);
  }
  for (const cls of [".apply-btn", ".apply-choice"]) {
    const block = apply.slice(apply.indexOf(cls + " {"), apply.indexOf("}", apply.indexOf(cls + " {")));
    assert.match(block, /border-radius: 999px/, cls);
  }
});

// P1 gates (Dec 29, 2026): maker/creator proof, marketing door
// specifics, partner/overflow door, hiring-manager target clarity,
// resume PDF, per-page OG cards, internal linking, Orlando depth.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("marketing door names specifics plainly, no ranking promise", () => {
  const offer = read("content/offer.ts");
  assert.match(offer, /Google listing, reviews, search, social, and what AI answers say about you/);
  assert.match(offer, /3 fixes in order, numbers checked after\. No ranking promises/);
  assert.match(read("content/conversation.ts"), /what AI answers say\. Same facts everywhere, 3 fixes in order/);
});

test("partner overflow door: white-label, non-poach, quoted in writing, no price promised", () => {
  const offer = read("content/offer.ts");
  assert.match(offer, /Overflow help for agencies and designers/);
  assert.match(offer, /Your client stays your client\. No poaching, in writing/);
  assert.match(offer, /Scope, price, and dates agreed in writing before work starts, quoted per job/);
  assert.ok(!offer.includes("$250"), "no wholesale price promised on site");
  const promise = read("app/promise/page.tsx");
  assert.match(promise, /id="partner"/);
  assert.match(promise, /partnerDoor\.body/);
  assert.match(promise, /Start a partner brief/);
});

test("maker/creator proof: shipped products plus labeled concept", () => {
  const proof = read("app/proof/page.tsx");
  assert.match(proof, /For makers and creators/);
  assert.match(proof, /Shipped, not concepts: RealCost/);
  assert.match(proof, /Locked-In is an offline daily focus app/);
  assert.match(proof, /Concept example, sample only, not a client/);
  assert.match(proof, /href="\/work\/realcost\/"/);
  assert.match(proof, /href="\/work\/locked-in\/"/);
});

test("hiring-manager target role clarity, degree, no school, never coder/engineer", () => {
  const resume = read("content/resume.ts");
  assert.match(resume, /Target roles: UI\/UX, product, and digital marketing strategist\. B\.S\. Digital Marketing expected 2027/);
  assert.match(read("components/ResumeView.tsx"), /resume\.targetRoles/);
  assert.match(read("app/resume/page.tsx"), /Target roles: UI\/UX, product, and digital marketing strategist/);
  assert.match(read("content/conversation.ts"), /Target roles: UI\/UX, product, and digital marketing strategist/);
  for (const rel of ["content/resume.ts", "app/resume/page.tsx", "content/conversation.ts"]) {
    assert.ok(!read(rel).includes("Full Sail"), `${rel} names the school`);
  }
});

test("resume PDF download exists, generated from resume data", () => {
  assert.match(read("components/ResumeView.tsx"), /href="\/marco-serrano-resume\.pdf"[\s\S]*?download=/);
  assert.ok(existsSync(join(root, "public/marco-serrano-resume.pdf.b64")), "PDF .b64 missing");
  const pdf = Buffer.from(read("public/marco-serrano-resume.pdf.b64"), "base64").toString("latin1");
  assert.ok(pdf.startsWith("%PDF-"), "not a PDF");
  assert.match(pdf, /Marco Serrano/);
  assert.match(pdf, /Target roles: UI\/UX, product, and digital marketing strategist/);
  assert.match(pdf, /expected 2027/);
  assert.ok(!pdf.includes("Full Sail"));
  assert.match(read("scripts/decode-og.mjs"), /marco-serrano-resume\.pdf\.b64/);
});

test("per-page OG cards wired and present", () => {
  const pages = {
    "app/page.tsx": "home", "app/orlando/page.tsx": "orlando", "app/proof/page.tsx": "proof",
    "app/promise/page.tsx": "promise", "app/scorecard/page.tsx": "scorecard",
    "app/resume/page.tsx": "resume", "app/apply/page.tsx": "apply",
  };
  for (const [rel, key] of Object.entries(pages)) {
    assert.match(read(rel), new RegExp(`ogImageFor\\("${key}"`), `${rel} missing ${key} OG`);
    const png = Buffer.from(read(`public/og-${key}.png.b64`), "base64");
    assert.equal(png.subarray(1, 4).toString(), "PNG", `og-${key} not PNG`);
    assert.equal(png.readUInt32BE(16), 1200, `og-${key} width`);
    assert.equal(png.readUInt32BE(20), 630, `og-${key} height`);
  }
});

test("internal linking across offer pages, apply, resume", () => {
  const shell = read("components/OfferPageShell.tsx");
  for (const href of ["/orlando/", "/promise/", "/proof/", "/scorecard/", "/resume/"]) {
    assert.ok(shell.includes(`href="${href}"`), `shell footer missing ${href}`);
  }
  assert.match(read("app/proof/page.tsx"), /href="\/promise\/#partner"/);
  assert.match(read("app/scorecard/page.tsx"), /href="\/orlando\/"/);
  assert.match(read("app/orlando/page.tsx"), /href="\/promise\/"/);
  // Apply stays the single CTA path per page (no shell duplicate rule).
  assert.ok(!shell.includes('href="/apply/">Apply'), "shell must not duplicate Apply");
});

test("Orlando depth plain: based, hours, checks named, Orlando Florida only", () => {
  const orlando = read("app/orlando/page.tsx");
  assert.match(orlando, /Orlando, plainly/);
  assert.match(orlando, /based in Orlando, Florida, and works remote across the United States/);
  for (const item of ["Google listing.", "Reviews.", "Search and social.", "AI answers.", "Your main path on a phone."]) {
    assert.ok(orlando.includes(item), `missing check ${item}`);
  }
  assert.match(orlando, /No rankings or bookings promised/);
});

test("founding and care plan terms unchanged", () => {
  const offer = read("content/offer.ts");
  assert.match(offer, /Founding Client Discovery: \$400 \(regular \$600, first 3 clients\)/);
  assert.match(offer, /one small fix a month \(no rollover\)/);
});

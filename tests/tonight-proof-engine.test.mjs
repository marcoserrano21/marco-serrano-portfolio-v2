// Tonight proof engine gates (Marco, Dec 28, 2026, plain words Dec 29):
// three doors kept separate, see-the-fix-first Discovery with a
// timing-only promise, $99 Care Plan after Launch (no $99 product
// before it), missed-call text-back priced in Discovery, honest dated
// scorecard, proof across categories, Orlando, Florida only.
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
    return /\.(ts|tsx)$/.test(name) ? [child] : [];
  });
}

const sourceFiles = ["app", "content", "components", "lib"].flatMap(walk);
const allSource = sourceFiles.map(read).join("\n");
const offer = read("content/offer.ts");

test("scorecard and proof routes, loadings, and sitemap entries exist", () => {
  for (const rel of [
    "app/scorecard/page.tsx",
    "app/scorecard/loading.tsx",
    "app/proof/page.tsx",
    "app/proof/loading.tsx",
  ]) {
    assert.ok(existsSync(join(root, rel)), `missing ${rel}`);
  }
  const sitemap = read("app/sitemap.ts");
  assert.match(sitemap, /url: `\$\{siteUrl\}\/scorecard\/`/);
  assert.match(sitemap, /url: `\$\{siteUrl\}\/proof\/`/);
  assert.match(read("lib/site.ts"), /siteLastModified = "2026-12-28"/);
});

test("delivery guarantee is preview in 7 days or second half waived, never revenue", () => {
  assert.match(offer, /clickable Discovery preview arrives within 7 days after we start, or you do not pay the second half/);
  // Guarantee lives once on Orlando and Promise, and in typed Gon
  // promise answers. Proof and Scorecard close on price instead.
  for (const rel of [
    "app/orlando/page.tsx",
    "app/promise/page.tsx",
    "lib/gonCorpus.ts",
  ]) {
    const text = read(rel);
    assert.ok(
      /deliveryGuaranteeLabel|preview arrives within 7 days after we start|Preview in 7 days or the second half is waived|clickable fix/.test(text),
      `${rel} must carry the delivery guarantee`,
    );
    assert.ok(
      !/guarantee(?:d|s)? (?:more )?(?:rankings|traffic|bookings|revenue)/i.test(text),
      `${rel} must not guarantee outcomes`,
    );
  }
});

test("three doors: free snapshot outreach-only, see the fix first, no $99 product", () => {
  assert.match(offer, /free 48-hour snapshot is outreach-only/i);
  assert.match(offer, /one screenshot and one problem named/);
  assert.match(offer, /Not a full build, and not something you can order/);
  assert.match(offer, /Discovery: see the fix first/);
  assert.match(offer, /export const threeDoors/);
  assert.match(read("app/promise/page.tsx"), /Nothing to buy monthly before Launch/);
  assert.ok(!/2 small updates/.test(allSource), "old care wording reconciled to one small fix");
});

test("care plan: monthly post, drafted review replies, one small fix, numbers snapshot", () => {
  for (const phrase of [
    "one Google post a month",
    "review replies drafted for your approval",
    "one small fix a month",
    "monthly numbers snapshot",
    "checks that your site stays up and secure, and bug fixes",
    "Care Plan is $99/month through Stripe",
    "Cancel with 7 days notice",
  ]) {
    assert.ok(offer.includes(phrase), `offer.ts missing care plan phrase: ${phrase}`);
  }
});

test("missed-call text-back is a Launch add-on priced in Discovery, tools you own", () => {
  assert.match(offer, /Missed-call text-back is a Launch add-on, priced in Discovery/);
  assert.match(offer, /No reselling\. No AI receptionist/);
  assert.ok(!/text-back[^.]*\$\d/i.test(allSource), "text-back price is not approved, stays unpriced");
});

test("scorecard numbers are dated, exact, and zero clients is plain", () => {
  assert.match(offer, /asOfLabel: "December 28, 2026"/);
  assert.match(offer, /updatedLabel: "Updated weekly"/);
  for (const row of [
    '{ label: "Businesses contacted", value: "7"',
    '{ label: "Replies", value: "1"',
    '{ label: "Calls booked", value: "0"',
    '{ label: "Clients", value: "0"',
    '{ label: "Collected", value: "$0"',
    '{ label: "Founding spots open", value: "3"',
    '{ label: "Concept demos built", value: "7"',
  ]) {
    assert.ok(offer.includes(row), `scorecard row missing: ${row}`);
  }
  const page = read("app/scorecard/page.tsx");
  assert.match(page, /Zero clients,/);
  assert.match(page, /in writing\./);
  assert.match(page, /primaryHref=\{offer\.applyHref\}/);
  assert.ok(!/<form\b/i.test(page), "scorecard has no form");
});

test("proof crosses categories, concept labeled, demos from content", () => {
  const page = read("app/proof/page.tsx");
  assert.match(page, /getProject\("spec-demos"\)/);
  assert.match(page, /Yo, I'm Marco\. Websites, marketing \+ AI tools for people ready to grow\. Discovery /);
  assert.match(page, /founding\.priceLabel/);
  assert.match(page, /Concept/);
  assert.match(page, /not clients/);
  assert.ok(!/serrano-[a-z0-9-]+\.pages\.dev/.test(page), "demo URLs come from projects.ts");
  assert.ok(!/salon (?:specialist|vertical|only)|built for salons/i.test(allSource),
    "no salon-led claim anywhere");
  const projects = read("content/projects.ts");
  const start = projects.indexOf('slug: "spec-demos"');
  const block = projects.slice(start, projects.indexOf("story: {", start));
  assert.equal([...block.matchAll(/href:\s*"(https:\/\/[^"]+)"/g)].length, 7);
});

test("public copy names Orlando, Florida only, never the neighborhood", () => {
  const banned = new RegExp(["lee", "vista"].join("\\s+"), "i");
  for (const rel of sourceFiles) {
    assert.ok(!banned.test(read(rel)), `${rel} must not name the neighborhood`);
  }
});

test("Gon help answer stays short; detail lives behind cost, proof, and promise", () => {
  const conversation = read("content/conversation.ts");
  const services = conversation.slice(conversation.indexOf("  services: {"), conversation.indexOf('  "get-first": {'));
  // Gon talks about Marco, never as Marco; personal facts stay in Who is Marco.
  assert.match(services, /Marco helps you look legit online\./);
  assert.doesNotMatch(services, /I'm Marco|Filipino|Penny supervises/);
  const personal = conversation.slice(conversation.indexOf("  personal: {"), conversation.indexOf('  "marco-more": {'));
  assert.match(personal, /Marco is a Filipino kid in Orlando, Florida\./);
  assert.match(personal, /Penny supervises\./);
  assert.match(services, /Websites/);
  assert.match(services, /Marketing/);
  assert.match(services, /Analytics and numbers/);
  assert.ok(!/carePlanLabel|deliveryGuaranteeLabel|textBackAddonLabel/.test(services),
    "services answer must not dump terms labels");
  const corpus = read("lib/gonCorpus.ts");
  assert.match(corpus, /Preview in 7 days or the second half is waived/);
  assert.match(corpus, /href: "\/scorecard\/",/);
  assert.match(corpus, /href: "\/proof\/",/);
  assert.match(corpus, /href: "\/promise\/",/);
  assert.match(corpus, /href: "\/orlando\/",/);
});

test("audit fix round: exact categories, non-salon first, repetition caps, one Apply path", () => {
  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");
  const proof = read("app/proof/page.tsx");
  const scorecardPage = read("app/scorecard/page.tsx");
  const shell = read("components/OfferPageShell.tsx");

  // Category line matches the actual seven demos; no Pilates demo exists.
  assert.ok(!/pilates/i.test(orlando), "orlando must not claim a Pilates demo");
  assert.match(orlando, /detailing, house cleaning,\s+Brazilian Jiu-Jitsu, and salons/);

  // Non-salon demos lead on proof and orlando (hero is the detailing demo).
  for (const [rel, text] of [["orlando", orlando], ["proof", proof]]) {
    assert.match(text, /categoryRank/, `${rel} orders demos non-salon first`);
    const detailing = text.indexOf("detailing");
    assert.ok(detailing !== -1, `${rel} names detailing`);
  }
  assert.match(proof, /detailing, house cleaning, Brazilian Jiu-Jitsu, and salons/);

  // Findings are framed plainly: found, then concept fix.
  assert.match(proof, /Found: \{demo\.friction\}/);
  assert.match(proof, /what we found,\s+then the concept fix/);

  // Three-doors intros do not repeat the door labels verbatim.
  for (const [rel, text] of [["orlando", orlando], ["promise", promise]]) {
    assert.ok(!text.includes("leakSnapshotLabel"), `${rel} intro repeats leak snapshot copy`);
    assert.ok(!text.includes("previewPlusPlanLabel"), `${rel} intro repeats preview-plus-plan copy`);
  }
  const doors = offer.slice(offer.indexOf("export const threeDoors"), offer.indexOf("export const scorecard"));
  assert.ok(!/guarantee|text-back/i.test(doors), "door bodies carry no guarantee or text-back repeat");

  // Guarantee max two mentions per page, text-back max one (Launch/add-on spot).
  for (const [rel, text] of [
    ["orlando", orlando],
    ["promise", promise],
    ["proof", proof],
    ["scorecard", scorecardPage],
  ]) {
    assert.ok((text.match(/guarantee/gi) ?? []).length <= 2, `${rel} guarantee mentions over cap`);
    assert.ok((text.match(/text-?back/gi) ?? []).length <= 1, `${rel} text-back mentions over cap`);
  }
  assert.match(promise, /Missed-call text-back is an add-on, priced in Discovery/);
  assert.match(orlando, /textBackAddonLabel/);

  // One proof link in the orlando concept section; shell has no Apply link
  // competing with the hero or bottom primary CTA.
  assert.equal((orlando.match(/href="\/proof\/"/g) ?? []).length, 1);
  assert.ok(!orlando.includes("/work/spec-demos/"), "overlapping proof link removed");
  assert.ok(!shell.includes('href="/apply/"'), "shell nav/footer carry no Apply duplicate");
  assert.match(shell, /href="\/proof\/"/);
  assert.match(shell, /href="\/scorecard\/"/);
});

test("PR40 audit fix round: date, dedupe, care alignment, guarantee scope, Gon scroll", () => {
  const offer = read("content/offer.ts");
  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");
  const desktop = read("components/DesktopExperience.tsx");
  const chat = read("components/Chat.tsx");
  assert.match(offer, /asOfLabel: "December 28, 2026"/);
  assert.ok(!/July 15/.test(offer + read("app/scorecard/page.tsx")), "no stale July scorecard date");
  assert.equal((desktop.match(/href="\/orlando\/">Orlando businesses/g) ?? []).length, 1);
  assert.equal((desktop.match(/href="\/promise\/">Written promise/g) ?? []).length, 1);
  assert.match(orlando, /offer\.terms\.carePlanLabel/);
  assert.match(promise, /offer\.terms\.carePlanLabel/);
  assert.match(offer, /clickable Discovery preview arrives within 7 days after we start, or you do not pay the second half/);
  assert.match(offer, /Full Discovery takes 7 to 10 days/);
  assert.ok(!chat.includes("if (state.turns.length <= 1) return;"), "initial Gon suggestions scroll into view");
});

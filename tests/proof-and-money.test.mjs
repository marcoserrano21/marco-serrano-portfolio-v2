// Proof visuals, sample teardown, Netlify brief capture, privacy copy.
// Static source checks in the same style as the other gates: these pin
// the honesty labels and the money chain so a copy edit cannot quietly
// turn a sample into a claim or a form attempt into a counted submit.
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
const allSource = ["app", "content", "components", "lib"].flatMap(walk).map(read).join("\n");

test("each flagship project has two labeled visuals that exist on disk", () => {
  const projects = read("content/projects.ts");
  for (const slug of ["demo-drive-hub", "virtual-office", "realcost", "locked-in"]) {
    const start = projects.indexOf(`slug: "${slug}"`);
    assert.ok(start >= 0, `missing project ${slug}`);
    const block = projects.slice(start, projects.indexOf("story: {", start));
    const srcs = [...block.matchAll(/src: "(\/work\/[^"]+)"/g)].map((m) => m[1]);
    assert.equal(srcs.length, 2, `${slug} should carry two visuals, found ${srcs.length}`);
    for (const src of srcs) {
      const file = join(root, "public", src);
      // Binaries travel as .b64 text (see scripts/decode-og.mjs), so a
      // fresh checkout has the .b64 until the decode step runs.
      const stored = existsSync(file) ? file : `${file}.b64`;
      assert.ok(existsSync(stored), `visual missing on disk: ${src}`);
      assert.ok(statSync(stored).size < 220_000, `visual too heavy: ${src}`);
    }
    const captions = [...block.matchAll(/caption:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
    assert.equal(captions.length, 2, `${slug} visuals need captions`);
    for (const caption of captions) {
      assert.match(caption, /sample|illustrative/i, `${slug} caption must label sample data: ${caption}`);
    }
    assert.match(block, /width: \d+,\s*\n\s*height: \d+/, `${slug} visuals need dimensions`);
  }
  // Locked-In has no real capture available, so its visuals must say
  // diagram, never imply a screenshot. Demo Drive Hub now carries real
  // screenshots of the live demo store (sample data labeled in captions).
  {
    const start = projects.indexOf('slug: "locked-in"');
    const block = projects.slice(start, projects.indexOf("story: {", start));
    assert.match(block, /not a screenshot/i, "locked-in must disclaim screenshot");
  }
  {
    const start = projects.indexOf('slug: "demo-drive-hub"');
    const block = projects.slice(start, projects.indexOf("story: {", start));
    assert.match(block, /Real screenshot of the live/i, "demo-drive-hub must label real screenshots");
    assert.doesNotMatch(block, /Illustrative diagram/i, "demo-drive-hub diagrams retired");
  }
  assert.match(projects, /less than a month/, "Demo Drive labeled short pilot");
  assert.match(projects, /no longer in use/, "Demo Drive labeled ended");
  assert.ok(!/15 advisors|147/.test(projects), "unverified Demo Drive numbers must not return");
});

test("case studies render visuals as lazy figures with reserved aspect ratio", () => {
  const view = read("components/CaseStudyView.tsx");
  assert.match(view, /<figure/);
  assert.match(view, /<figcaption>\{visual\.caption\}<\/figcaption>/);
  assert.match(view, /loading="lazy"/);
  assert.match(view, /aspectRatio/);
  assert.match(view, /width=\{visual\.width\}/);
  assert.match(view, /height=\{visual\.height\}/);
});

test("sample teardown route is fictional, labeled, priced, and linked", () => {
  const page = read("app/teardown/page.tsx");
  assert.match(page, /Sample Discovery teardown/);
  assert.match(page, /fictional/i);
  assert.ok((page.match(/sample/gi) ?? []).length >= 8, "sample label repeats through the page");
  for (const section of ["bottleneck", "evidence", "The fix", "measure", "What you get"]) {
    assert.match(page, new RegExp(section, "i"), `teardown missing section: ${section}`);
  }
  assert.match(page, /founding\.priceLabel/);
  assert.match(page, /founding\.regularPriceLabel/);
  assert.match(page, /No client results are claimed/);
  assert.match(page, /ContactForm/, "teardown carries the brief form");
  assert.match(page, /calendlyUrl/, "teardown carries the Calendly CTA");
  assert.match(read("app/sitemap.ts"), /\/teardown\//, "sitemap lists teardown");
  assert.match(read("components/DesktopExperience.tsx"), /href="\/teardown\/"/, "founding offer links teardown");
  assert.match(read("content/gonKnowledge.ts"), /teardownAnswer/);
  assert.match(read("lib/gonCompose.mjs"), /ACTION_TEARDOWN_RE/);
  assert.match(read("lib/gonCorpus.ts"), /offer-teardown/);
});

test("brief form captures through Netlify Forms with honeypot and fallback", () => {
  const form = read("components/ContactForm.tsx");
  assert.match(form, /name="serrano-brief"/);
  assert.match(form, /method="POST"/);
  assert.match(form, /data-netlify="true"/);
  assert.match(form, /netlify-honeypot/);
  assert.match(form, /name="form-name" value="serrano-brief"/);
  assert.match(form, /name="bot-field"/);
  assert.match(form, /body\.set\("form-name", "serrano-brief"\)/);
  assert.match(form, /fetch\("\/", \{/);
  assert.match(form, /application\/x-www-form-urlencoded/);
  assert.match(form, /formspree\.io\/f\//, "Formspree path kept when an ID is set");
  assert.match(form, /mailtoHref\(\)/, "mailto fallback keeps the typed text");
  assert.ok(!/not connected/i.test(form), "no stale not-connected copy");
  // Hidden static form registers the form at Netlify deploy time.
  const layout = read("app/layout.tsx");
  assert.match(layout, /name="serrano-brief"/);
  assert.match(layout, /data-netlify="true"/);
  for (const field of ["name", "email", "starting_point", "timeline", "link", "message", "bot-field"]) {
    assert.ok(layout.includes(`name="${field}"`), `static detection form missing field ${field}`);
  }
});

test("brief_submit fires only after the server accepts the brief", () => {
  const form = read("components/ContactForm.tsx");
  assert.equal(form.split('track("brief_submit")').length - 1, 1, "brief_submit wired exactly once");
  const submitAt = form.indexOf('track("brief_submit")');
  assert.ok(submitAt > form.indexOf('setStatus("success")'), "brief_submit after success state");
  assert.ok(submitAt > form.indexOf("if (!response.ok) throw"), "brief_submit after ok check");
});

test("privacy copy describes GA4 accurately, no cookie denial", () => {
  const conversation = read("content/conversation.ts");
  assert.match(conversation, /Google Analytics 4/);
  assert.match(conversation, /Do Not Track, or Global Privacy Control/);
  assert.match(conversation, /No personal information is sent in analytics events/);
  assert.match(conversation, /nothing is sold/);
  assert.match(conversation, /only after you accept analytics/);
  assert.ok(!/no cookies/i.test(allSource), "must not claim no cookies while GA4 runs");
  assert.ok(!/anonymous page views/i.test(allSource), "must not claim anonymous page views");
  assert.ok(!/cross-site tracking/i.test(allSource) || /Do Not Track/.test(allSource));
});

test("no Full Sail mentions, including the teardown route", () => {
  assert.ok(!allSource.includes("Full Sail"));
});

test("AI Anxiety case carries live-essay artwork, honestly captioned", () => {
  const projects = read("content/projects.ts");
  const start = projects.indexOf('slug: "the-shape-of-ai-anxiety"');
  const block = projects.slice(start, projects.indexOf('slug: "coursework"', start));
  const srcs = [...block.matchAll(/src: "(\/work\/ai-anxiety-[^"]+)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, 2, "AI Anxiety should carry two visuals");
  for (const src of srcs) {
    const file = join(root, "public", src);
    const stored = existsSync(file) ? file : `${file}.b64`;
    assert.ok(existsSync(stored), `visual missing on disk: ${src}`);
    assert.ok(statSync(stored).size < 220_000, `visual too heavy: ${src}`);
  }
  assert.equal((block.match(/Artwork from the live essay \(generative image set\), not a screenshot/g) ?? []).length, 2);
  assert.match(block, /Pew Research Center, November 2023/);
  assert.match(block, /52% more concerned than excited/);
  assert.match(block, /editorial take, labeled as opinion/);
});

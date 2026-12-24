// Zero-budget technical SEO gates (Dec 23, 2026): keyword intent without
// stuffing, ProfessionalService schema, crawlable internal links, heading
// order, llms.txt, and the IndexNow key file. No ranking claims anywhere.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("title and description carry intent once, within display limits", () => {
  const site = read("lib/site.ts");
  const title = site.match(/export const siteTitle = "([^"]+)";/)[1];
  assert.ok(title.length <= 65, `title ${title.length} chars`);
  assert.match(title, /Marco Serrano/);
  assert.match(title, /UI\/UX Designer/);
  assert.match(title, /Digital Marketing Strategist/);
  const description = site.match(/export const siteDescription =\s*"([^"]+)";/)[1];
  assert.ok(description.length <= 160, `description ${description.length} chars`);
  assert.match(description, /Orlando/);
  assert.match(description, /Serrano Signal/);
});

test("JSON-LD has Person, WebSite, and ProfessionalService with real facts", () => {
  const page = read("app/page.tsx");
  assert.match(page, /"@type": "Person"/);
  assert.match(page, /"@type": "WebSite"/);
  assert.match(page, /"@type": \["Organization", "ProfessionalService"\]/);
  assert.match(page, /jobTitle: "UI\/UX Designer and Digital Marketing Strategist/);
  assert.ok(!/aggregateRating|reviewCount|ratingValue/.test(page), "no invented ratings");
});

test("homepage has no redundant footer link block; case pages keep crawlable links", () => {
  // Marco Dec 24, 2026: the homepage footer Selected Work link block is
  // redundant with Projects, so it stays removed. Case-study cross-links
  // and the consent banner privacy link remain.
  const page = read("app/page.tsx");
  assert.ok(!page.includes('aria-label="Selected work"'), "footer nav removed");
  assert.ok(!page.includes("Selected work by Marco Serrano"), "footer heading removed");
  assert.match(page, /"@type": "ItemList"/, "structured project list stays");
  const work = read("app/work/[slug]/page.tsx");
  assert.match(work, /aria-label="More selected work"/);
  assert.match(work, /function metaDescription/);
  assert.match(read("components/ConsentBanner.tsx"), /href="\/privacy\/"/);
});

test("resume has one h1 and h2 sections; 404 does not canonicalize home", () => {
  const resume = read("components/ResumeView.tsx");
  assert.equal((resume.match(/<h1>/g) ?? []).length, 1);
  assert.ok(!resume.includes("<h3>"), "no skipped heading level");
  assert.match(read("app/not-found.tsx"), /canonical: null/);
});

test("llms.txt and IndexNow key file are present and consistent", () => {
  const llms = read("public/llms.txt");
  assert.match(llms, /https:\/\/marco-serrano\.com\//);
  assert.match(llms, /No rankings or traffic promised/);
  const keyFiles = readdirSync(join(root, "public")).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  assert.equal(keyFiles.length, 1, "exactly one IndexNow key file");
  const key = keyFiles[0].replace(/\.txt$/, "");
  assert.equal(read(`public/${keyFiles[0]}`).trim(), key, "key file content must equal its filename");
  assert.ok(existsSync(join(root, "app/manifest.ts")));
});

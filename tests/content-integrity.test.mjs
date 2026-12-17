// Content integrity gates. Plain node:test plus fs reads, no extra deps.
// These scan source text on purpose: price, contact, and claim drift is a
// copy problem, and copy lives in app, content, components, and lib.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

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
const sourceByFile = new Map(sourceFiles.map((file) => [file, read(file)]));
const allSource = [...sourceByFile.values()].join("\n");

const BANNED = [
  "Serrano Studio",
  "Path A",
  "Path B",
  "Path C",
  "path a",
  "path b",
  "path c",
  "freelance paths",
  "mserran15",
  "price only",
  "never leaves the device",
  "never leaves your device",
  "three Orlando locations",
  "across three locations",
  "2 revision",
  "two revision rounds",
  "30 days of fixes",
  "30-day bug",
  "alumniOf",
  "/og.svg",
  "\u2014",
];

test("banned legacy phrases and claims appear zero times in source", () => {
  const hits = [];
  for (const [file, text] of sourceByFile) {
    for (const phrase of BANNED) {
      if (text.includes(phrase)) hits.push(`${file}: ${JSON.stringify(phrase)}`);
    }
  }
  assert.deepEqual(hits, [], `banned phrases found:\n${hits.join("\n")}`);
});

test("exactly one contact email, the Serrano Signal inbox", () => {
  const emails = new Set(
    [...allSource.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)]
      .map((match) => match[0].toLowerCase())
      .filter((email) => !email.endsWith("@example.com")),
  );
  assert.deepEqual([...emails], ["hello@serranosignal.com"]);
});

test("exactly one Calendly link, the current event", () => {
  const links = new Set(
    [...allSource.matchAll(/calendly\.com\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+/g)].map((match) => match[0]),
  );
  assert.deepEqual([...links], ["calendly.com/mhmjay15/30min"]);
});

test("offer prices are present and consistent", () => {
  for (const price of ["$500", "$750", "$2,500", "$1,500"]) {
    assert.ok(allSource.includes(price), `missing visible price ${price}`);
  }
  const site = read("lib/site.ts");
  for (const value of ["price: 750", "foundingPrice: 500", "price: 2500", "price: 1500"]) {
    assert.ok(site.includes(value), `lib/site.ts missing ${value}`);
  }
  assert.match(allSource, /first 3/);
});

test("selected project slugs exist in content, including virtual-office", () => {
  const projects = read("content/projects.ts");
  for (const slug of [
    "demo-drive-hub",
    "virtual-office",
    "realcost",
    "locked-in",
    "the-shape-of-ai-anxiety",
    "coursework",
    "gon",
  ]) {
    assert.ok(projects.includes(`slug: "${slug}"`), `content/projects.ts missing slug ${slug}`);
  }
});

test("sitemap lists home, resume, and every project route with trailing slashes", () => {
  const sitemap = read("app/sitemap.ts");
  const site = read("lib/site.ts");
  assert.ok(site.includes('"virtual-office"'), "selected slugs must include virtual-office");
  assert.match(sitemap, /selectedProjectSlugs/);
  assert.match(sitemap, /\/work\/\$\{slug\}\//);
  assert.match(sitemap, /\/resume\//);
});

test("schema names Serrano Signal and digital marketing, no school", () => {
  const page = read("app/page.tsx");
  assert.match(page, /digital marketer/);
  assert.match(page, /knowsAbout/);
  assert.match(page, /Google Analytics 4/);
  assert.match(page, /Organization/);
  assert.match(page, /ItemList/);
  assert.ok(read("lib/site.ts").includes("Serrano Signal"));
});

test("zero Full Sail mentions anywhere on the site", () => {
  assert.ok(!allSource.includes("Full Sail"), "school name must not appear in source");
  for (const rel of ["public/og.svg", "public/work/coursework.svg"]) {
    assert.ok(!read(rel).includes("Full Sail"), `${rel} must not name the school`);
  }
});

test("digital marketer positioning is present and honestly labeled", () => {
  assert.match(read("components/DesktopExperience.tsx"), /DIGITAL MARKETING/);
  assert.match(allSource, /B\.S\. Digital Marketing/);
  assert.match(allSource, /Business Certificate/);
  assert.match(allSource, /GA4 and Mixpanel/);
  assert.match(allSource, /local SEO/i);
  assert.match(allSource, /coursework/i);
  assert.ok(!/client marketing results(?!\.)/.test(allSource.replace(/not client marketing results/g, "")));
});

test("Gon answers digital marketing from coursework facts", () => {
  const matcher = read("lib/gonMatcher.ts");
  assert.match(matcher, /growth-minded digital marketer/);
  assert.match(matcher, /GA4 and Mixpanel analytics/);
  assert.ok(!matcher.includes("Full Sail"));
});

test("OG image is the batch 4 PNG at /og.png", () => {
  assert.ok(read("lib/site.ts").includes('url: "/og.png"'));
  assert.ok(
    (existsSync(join(root, "public/og.png")) || existsSync(join(root, "public/og.png.b64"))),
    "OG PNG source is missing. Expected public/og.png or public/og.png.b64 decoded before build.",
  );
});

test("trailingSlash is on and CSP allows music hosts", () => {
  assert.match(read("next.config.ts"), /trailingSlash:\s*true/);
  const headers = read("public/_headers");
  for (const host of [
    "https://cdn-images.dzcdn.net",
    "https://image-cdn-fa.spotifycdn.com",
    "https://is1-ssl.mzstatic.com",
    "https://audio-ssl.itunes.apple.com",
  ]) {
    assert.ok(headers.includes(host), `CSP must allow ${host} for the restored music player`);
  }
  assert.ok(headers.includes("https://formspree.io"));
  assert.ok(headers.includes("https://*.goatcounter.com"));
});

test("package manifest is renamed, motion-free, and pinned to Node 22", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "marco-serrano-portfolio");
  assert.equal(pkg.packageManager, "npm@10.9.2");
  assert.match(pkg.engines.node, />=22/);
  assert.ok(!("motion" in (pkg.dependencies ?? {})), "motion dependency must stay removed");
  for (const script of ["typecheck", "lint", "test", "build"]) {
    assert.ok(pkg.scripts[script], `missing npm script ${script}`);
  }
});

test("netlify config pins Node 22 and has no SPA fallback", () => {
  const toml = read("netlify.toml");
  assert.match(toml, /NODE_VERSION = "22"/);
  assert.ok(!/\[\[redirects\]\]/.test(toml), "no redirects, unknown paths must 404 for real");
  assert.ok(!toml.includes('to = "/index.html"'));
});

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
  "finish using",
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
  for (const price of ["$400", "$600", "$1,500", "$900"]) {
    assert.ok(allSource.includes(price), `missing visible price ${price}`);
  }
  const site = read("lib/site.ts");
  for (const value of ["price: 600", "foundingPrice: 400", "price: 1500", "price: 900"]) {
    assert.ok(site.includes(value), `lib/site.ts missing ${value}`);
  }
  assert.match(allSource, /first 3/);
});

test("pricing v5.2: no superseded prices, credit and splits exact", () => {
  for (const old of ["$500", "$2,500", "price: 750", "price: 2500", "foundingPrice: 500"]) {
    assert.ok(!allSource.includes(old), `superseded price remains: ${old}`);
  }
  assert.ok(!/Launch \$1,500/.test(allSource), "$1,500 is Design now, never Launch");
  assert.match(allSource, /Design \$1,500/);
  assert.match(allSource, /Launch \$900/);
  assert.match(allSource, /\$400 credit toward Design only if booked within 30 days after Discovery/);
  for (const split of ["$200/$200", "$300/$300", "$750/$750", "$450/$450"]) {
    assert.ok(allSource.includes(split), `missing 50/50 split ${split}`);
  }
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
  assert.match(page, /Digital Marketing Strategist/);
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
  const corpus = read("lib/gonCorpus.ts");
  const matcher = read("lib/gonMatcher.ts");
  const compose = read("lib/gonCompose.mjs");
  assert.match(corpus, /Marco studies marketing, not just design/);
  assert.match(corpus, /ads, search, social, and website numbers/);
  assert.match(corpus, /Labeled coursework, not client results/);
  assert.ok(!corpus.includes("Full Sail"));
  assert.ok(!matcher.includes("Full Sail"));
  assert.ok(!compose.includes("Full Sail"));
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
  // Cloudflare Pages builder rejects the packageManager field; removed
  // on the migration branch (29faa3a), Node pin lives in engines/wrangler.
  assert.equal(pkg.packageManager, undefined);
  assert.match(pkg.engines.node, />=22/);
  assert.ok(!("motion" in (pkg.dependencies ?? {})), "motion dependency must stay removed");
  for (const script of ["typecheck", "lint", "test", "build"]) {
    assert.ok(pkg.scripts[script], `missing npm script ${script}`);
  }
});

test("netlify config pins Node 22 and has no SPA fallback", () => {
  const toml = read("netlify.toml");
  assert.match(toml, /NODE_VERSION = "22"/);
  const redirects = [...toml.matchAll(/\[\[redirects\]\][\s\S]*?(?=\[\[|\[|$)/g)].map((m) => m[0]);
  assert.equal(redirects.length, 1, "only /api/applications redirect is allowed");
  assert.match(redirects[0], /from = "\/api\/applications"/);
  assert.match(redirects[0], /to = "\/.netlify\/functions\/applications"/);
  assert.match(redirects[0], /status = 200/);
  assert.ok(!toml.includes('from = "/*"'), "no catch-all redirect");
  assert.ok(!toml.includes('to = "/index.html"'));
});

test("exact home title, Marco Serrano siteName, and unified lime M brand mark", () => {
  const expectedTitle = "Marco Serrano | UI/UX Designer & Digital Marketing Strategist";
  const site = read("lib/site.ts");
  assert.ok(
    site.includes(`export const siteTitle = "${expectedTitle}";`),
    `lib/site.ts must define exact siteTitle: ${expectedTitle}`,
  );
  assert.match(read("app/layout.tsx"), /openGraph:\s*\{[\s\S]*?siteName,/);
  assert.match(read("app/page.tsx"), /openGraph:\s*\{[\s\S]*?siteName,/);

  const favicon = read("public/favicon.svg");
  assert.match(favicon, /<rect[^>]*fill="#10231B"/);
  assert.match(favicon, /<path[^>]*d="M6 25V7h4\.6L16 15\.8 21\.4 7H26v18h-4\.4V14\.4l-4\.1 6\.8h-3l-4\.1-6\.8V25H6Z"[^>]*fill="#D8F3A5"/);

  const brandMark = read("components/BrandMark.tsx");
  assert.match(brandMark, /fill="#10231B"/);
  assert.match(brandMark, /fill="#D8F3A5"/);
  assert.match(brandMark, /M6 25V7h4\.6L16 15\.8 21\.4 7H26v18h-4\.4V14\.4l-4\.1 6\.8h-3l-4\.1-6\.8V25H6Z/);
  assert.match(read("components/DesktopExperience.tsx"), /<BrandMark\b/);

  const ogSvg = read("public/og.svg");
  assert.ok(!ogSvg.includes(">G<"), "public/og.svg must use M mark, not G");
  assert.match(ogSvg, /fill="#10231B"/);
  assert.match(ogSvg, /fill="#D8F3A5"/);
  assert.match(ogSvg, /UI\/UX \| Product Design \| Digital Marketing/);
});

test("second-pass polish: resume dates deduped, non-sticky submit, project thumbnails", () => {
  const resume = read("content/resume.ts");
  assert.ok(
    !/org:\s*"Expected 2027",\s*dates:\s*"Expected 2027"/.test(resume),
    "resume education must not duplicate Expected 2027",
  );
  assert.ok(
    !/org:\s*"May 2025",\s*dates:\s*"May 2025"/.test(resume),
    "resume education must not duplicate May 2025",
  );
  assert.match(read("components/ResumeView.tsx"), /arr\.indexOf\(part\) === idx/);

  const css = read("app/globals.css");
  const submitMatch = css.match(/\.lime-form-submit\s*\{[^}]*\}/s);
  assert.ok(submitMatch, "missing .lime-form-submit rule");
  assert.ok(!/position:\s*sticky/.test(submitMatch[0]), ".lime-form-submit must not be sticky");

  const desktop = read("components/DesktopExperience.tsx");
  assert.match(desktop, /project\.visuals\?\.\[0\]/);
  assert.match(desktop, /project-card-thumb/);
  assert.match(desktop, /loading="lazy"/);
});

test("Discovery scope includes marketing check and clickable preview, price unchanged", () => {
  const offer = read("content/offer.ts");
  assert.match(offer, /marketing check \(Google listing, reviews, what AI answers say about you, and 3 fixes in order\)/);
  assert.match(offer, /clickable preview of the main fix/);
  assert.match(offer, /No rankings, traffic, bookings, or AI placement promised/);
  assert.match(read("app/teardown/page.tsx"), /3 fixes in the order I would do them/);
  assert.match(read("components/CaseStudyView.tsx"), /checks one main path/);
  assert.match(read("lib/site.ts"), /3 fixes in order/);
  assert.ok(!allSource.includes("Marketing Strategy"), "unconfirmed add-on stays off site");
  assert.ok(!allSource.includes("$2,000"), "unconfirmed add-on price stays off site");
});

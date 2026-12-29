// Orlando wedge (/orlando/) and written-promise (/promise/) gates.
// Plain node:test plus fs reads, no extra dependencies.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

const scopedFiles = [
  "app/orlando/page.tsx",
  "app/orlando/loading.tsx",
  "app/promise/page.tsx",
  "app/promise/loading.tsx",
  "components/OfferPageShell.tsx",
  "app/sitemap.ts",
];

test("orlando and promise routes and loading skeletons exist", () => {
  for (const rel of scopedFiles) {
    assert.ok(existsSync(join(root, rel)), `missing ${rel}`);
  }
});

test("metadata titles and descriptions match the approved draft without duplicate suffix", () => {
  const orlando = read("app/orlando/page.tsx");
  assert.ok(
    orlando.includes(
      'const title = "Web Design & Booking Fixes for Orlando Small Businesses | Marco Serrano";',
    ),
  );
  assert.match(orlando, /title:\s*\{\s*absolute:\s*title\s*\}/);
  assert.match(
    orlando,
    /Orlando UI\/UX and digital marketing for small businesses\. Start with Discovery: an audit, a marketing check, and a clickable preview of the fix in \$\{discovery\.timelineLabel\}\. You own the site, domain, and source\./,
  );
  assert.match(orlando, /alternates:\s*\{\s*canonical:\s*url\s*\}/);

  const promise = read("app/promise/page.tsx");
  assert.ok(
    promise.includes('const title = "Pricing & Written Promise | Serrano Signal, Orlando";'),
  );
  assert.match(promise, /title:\s*\{\s*absolute:\s*title\s*\}/);
  assert.match(
    promise,
    /Fixed prices, written terms\. Discovery \$\{discovery\.priceLabel\}, founding \$\{founding\.priceLabel\} for the first \$\{founding\.spots\} clients\. Design \$\{design\.priceLabel\}\. Launch \$\{launch\.priceLabel\}\. You own hosting, domain, and source\. No lock-in, no revenue promises\./,
  );
  assert.match(promise, /alternates:\s*\{\s*canonical:\s*url\s*\}/);
});

test("sitemap includes /orlando/ and /promise/ at priority 0.8", () => {
  const sitemap = read("app/sitemap.ts");
  assert.match(
    sitemap,
    /url:\s*`\$\{siteUrl\}\/orlando\/`,[\s\S]*?priority:\s*0\.8/,
  );
  assert.match(
    sitemap,
    /url:\s*`\$\{siteUrl\}\/promise\/`,[\s\S]*?priority:\s*0\.8/,
  );
});

test("pricing imports from content/offer.ts with no drifted hardcoded prices", () => {
  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");

  assert.match(orlando, /from "@\/content\/offer"/);
  assert.match(promise, /from "@\/content\/offer"/);

  for (const drifted of ["$400", "$600", "$1,500", "$900", "$200", "$99"]) {
    assert.ok(!orlando.includes(drifted), `orlando hardcodes ${drifted}`);
    assert.ok(!promise.includes(drifted), `promise hardcodes ${drifted}`);
  }
  assert.ok(!/\$0(?![\d/])/.test(orlando), "orlando hardcodes $0");
  assert.ok(
    !promise.replace("offer.terms.carePlanLabel.match(/\\$0/)", "").includes("$0"),
    "promise hardcodes $0 outside offer.terms.carePlanLabel extraction",
  );

  assert.equal((promise.match(/\$75/g) ?? []).length, 1, "$75 appears once on promise page");
  assert.equal((orlando.match(/\$75/g) ?? []).length, 0, "$75 stays off orlando page");
});

test("orlando links /work/spec-demos/ and renders all 7 labeled concept demos from content/projects.ts", () => {
  const orlando = read("app/orlando/page.tsx");
  const projects = read("content/projects.ts");

  assert.match(orlando, /getProject\("spec-demos"\)/);
  assert.match(orlando, /href="\/work\/spec-demos\/"/);
  assert.match(orlando, /target="_blank"/);
  assert.match(orlando, /rel="noopener noreferrer"/);
  assert.match(orlando, /Concept demo:/);
  assert.ok((orlando.match(/concept/gi) ?? []).length >= 6, "concept label repeated clearly");

  const start = projects.indexOf('slug: "spec-demos"');
  const block = projects.slice(start, projects.indexOf("story: {", start));
  const demoUrls = [...block.matchAll(/href:\s*"(https:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert.equal(demoUrls.length, 7, "expected 7 live concept demo URLs in content/projects.ts");
  assert.ok(!/serrano-[a-z0-9-]+\.pages\.dev/.test(orlando), "demo URLs come from projects.ts, not duplicated");
  assert.match(orlando, /heroDemo\.visual\.src/, "hero reuses real concept-demo screenshot from projects.ts");
});

test("honesty, no-form, no-rating, and no-em-dash guardrails hold", () => {
  for (const rel of scopedFiles) {
    const text = read(rel);
    assert.ok(!text.includes("\u2014"), `${rel} contains an em dash`);
    assert.ok(!/<form\b/i.test(text), `${rel} must not contain a form`);
    assert.ok(!/<input\b/i.test(text), `${rel} must not contain an input`);
    assert.ok(
      !/aggregateRating|reviewCount|ratingValue/.test(text),
      `${rel} must not add ratings or reviews schema`,
    );
  }

  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");
  for (const [name, text] of [
    ["orlando", orlando],
    ["promise", promise],
  ]) {
    assert.ok(!/guarantee(?:d|s)? (?:more )?(?:rankings|traffic|bookings|revenue)/i.test(text), `${name} must not promise outcomes`);
    assert.ok(!/we promise (?:more )?(?:bookings|revenue|traffic|rankings)/i.test(text), `${name} must not promise outcomes`);
    assert.ok(!/100% money-back|full refund guarantee/i.test(text), `${name} must not offer money-back guarantee`);
  }
  assert.match(orlando, /Do you promise more bookings\?/);
  assert.match(orlando, /No\. Nobody honest can\./);
  assert.match(promise, /No money-back guarantee\./);
});

test("JSON-LD has BreadcrumbList and WebPage on both pages, FAQPage matching visible FAQ on orlando", () => {
  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");

  for (const [name, text] of [
    ["orlando", orlando],
    ["promise", promise],
  ]) {
    assert.match(text, /"@type": "BreadcrumbList"/, `${name} missing BreadcrumbList`);
    assert.match(text, /"@type": "WebPage"/, `${name} missing WebPage`);
  }

  assert.match(orlando, /"@type": "FAQPage"/);
  assert.match(orlando, /mainEntity:\s*orlandoFaqs\.map/);
  assert.match(orlando, /<OfferFaqList items=\{orlandoFaqs\} \/>/);

  const faqBlock = orlando.match(/const orlandoFaqs:[\s\S]*?\n\];/)?.[0] ?? "";
  assert.equal((faqBlock.match(/question:/g) ?? []).length, 4, "orlando FAQ must have exactly 4 questions");
  assert.ok(!/"@type": "FAQPage"/.test(promise), "promise page has no FAQPage schema");
});

test("accessibility, skeletons, scoped CSS, and reduced motion are wired", () => {
  const shell = read("components/OfferPageShell.tsx");
  assert.match(shell, /href="#main-content"/);
  assert.match(shell, /<main id="main-content"/);
  assert.match(shell, /aria-current=/);
  assert.match(shell, /href="\/privacy\/"/);
  assert.match(shell, /role="status"/);
  assert.match(shell, /aria-busy="true"/);
  assert.match(shell, /aria-hidden="true"/);

  const css = read("app/globals.css");
  const start = css.indexOf("Offer pages (/orlando/ and /promise/): editorial ledger scope (.op-*)");
  assert.ok(start >= 0, "globals.css missing scoped offer page section");
  const scopedCss = css.slice(start);
  assert.ok(!scopedCss.includes("\u2014"), "scoped CSS contains an em dash");
  assert.match(scopedCss, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(scopedCss, /outline: 2px solid var\(--text\);\s*\n\s*outline-offset: -3px;/);
});

test("QA fix round: no header Send a brief, promise hero has no CTA pair, no active-nav underline", () => {
  const shell = read("components/OfferPageShell.tsx");
  const header = shell.match(/<header className="op-header">[\s\S]*?<\/header>/)?.[0] ?? "";
  assert.ok(header.length > 0, "OfferPageShell missing op-header");
  assert.match(header, /Back to portfolio/);
  assert.match(header, /Orlando/);
  assert.match(header, /Promise/);
  assert.ok(!/Send a brief/i.test(header), "header must not include Send a brief");
  assert.ok(!shell.includes("op-nav-cta"), "OfferPageShell must not reference op-nav-cta");

  const promise = read("app/promise/page.tsx");
  const promiseHero = promise.match(/<header className="op-hero">[\s\S]*?<\/header>/)?.[0] ?? "";
  assert.ok(promiseHero.length > 0, "promise page missing op-hero header");
  assert.ok(!promiseHero.includes("OfferCtaPair"), "promise hero must not render OfferCtaPair");
  assert.ok(!/Send a brief/i.test(promiseHero), "promise hero must not include Send a brief");
  assert.ok(!/Book a 30-minute call/i.test(promiseHero), "promise hero must not include Book a call");
  assert.equal(
    (promise.match(/<OfferCtaPair\b/g) ?? []).length,
    1,
    "promise page must keep exactly one OfferCtaPair (in close section)",
  );

  const css = read("app/globals.css");
  const start = css.indexOf("Offer pages (/orlando/ and /promise/): editorial ledger scope (.op-*)");
  assert.ok(start >= 0, "globals.css missing scoped offer page section");
  const scopedCss = css.slice(start);
  assert.ok(!scopedCss.includes("op-nav-cta"), "scoped CSS must not define op-nav-cta");

  const activeNavRule =
    scopedCss.match(/\.op-nav-link\[aria-current="page"\]\s*\{[^}]*\}/)?.[0] ?? "";
  assert.ok(activeNavRule.length > 0, "missing active nav rule");
  assert.match(activeNavRule, /color:\s*var\(--accent-text\);/);
  assert.match(activeNavRule, /font-weight:\s*700;/);
  assert.ok(!/box-shadow|border|underline/.test(activeNavRule), "active nav must have no underline or border");

  // Price-row repetition trims on promise page.
  assert.match(
    promise,
    /description:\s*"Audit of one flow, marketing check, clickable preview of the key fix, prioritized fix plan\."/,
  );
  const afterLaunchBlock = promise.match(/name:\s*"After launch",[\s\S]*?\n  \},/)?.[0] ?? "";
  assert.ok(afterLaunchBlock.length > 0, "missing After launch price row");
  const afterLaunchDesc = afterLaunchBlock.match(/description:\s*`([^`]*)`/)?.[1] ?? "";
  assert.ok(afterLaunchDesc.length > 0, "missing After launch description");
  assert.ok(!afterLaunchDesc.includes("${selfManagePrice}"), "After launch description must not repeat $0");
  assert.ok(!afterLaunchDesc.includes("${carePlanPrice}"), "After launch description must not repeat $99/month");
  assert.match(afterLaunchDesc, /cancels with 7 days notice/i);
  assert.match(afterLaunchDesc, /\$\{smallChangeRate\}/);

  // Concept demo link text and accessible label on orlando page.
  const orlando = read("app/orlando/page.tsx");
  assert.ok(!orlando.includes("Open concept demo"), "visible link text should be Open demo");
  assert.match(orlando, /Open demo <span aria-hidden="true">↗<\/span>/);
  assert.match(orlando, /aria-label=\{`Open \$\{demo\.name\} concept demo`\}/);
  assert.match(orlando, /<span className="op-demo-label">Concept<\/span>/);
});

test("independent audit fixes: headlines, reply window, caption dedupe, column width, consent banner", () => {
  const orlando = read("app/orlando/page.tsx");
  const promise = read("app/promise/page.tsx");
  const projects = read("content/projects.ts");
  const css = read("app/globals.css");

  // Exact hero headlines and removal of old ones.
  assert.ok(orlando.includes("Orlando is trying to book you."));
  assert.ok(orlando.includes("Your website is talking them out of it."));
  assert.ok(!orlando.includes("Your customers are trying to book."));
  assert.ok(!orlando.includes("Something is getting in the way."));

  assert.ok(promise.includes("Every Serrano Signal price, in writing,"));
  assert.ok(promise.includes("before you pay a dollar."));
  assert.ok(!promise.includes("Everything in writing,"));
  assert.ok(!promise.includes("before you pay anything."));

  // Every reply promise includes Tuesday to Saturday.
  for (const [name, text] of [
    ["orlando", orlando],
    ["promise", promise],
  ]) {
    const matches = [...text.matchAll(/within one business day([^".]*)/gi)];
    assert.ok(matches.length > 0, `${name} should state reply window`);
    for (const m of matches) {
      assert.match(
        m[0],
        /within one business day, Tuesday to Saturday/i,
        `${name} reply line missing Tuesday to Saturday: ${m[0]}`,
      );
    }
  }

  // Orlando hero caption composition names UB Hair Salon & Spa and Winter Garden once.
  const ubCaptionMatch = projects.match(
    /name:\s*"UB Hair Salon & Spa"[\s\S]*?caption:\s*"([^"]+)"/,
  );
  assert.ok(ubCaptionMatch, "missing UB Hair caption in content/projects.ts");
  assert.match(
    orlando,
    /const heroCaption = heroDemo\s*\?\s*`Concept demo: \$\{heroDemo\.visual\.caption\.replace\(\s*\/\^Real screenshot of the speculative concept demo for\\s\+\/i,\s*"",\s*\)\}`\s*:\s*"";/,
  );
  const renderedCaption = `Concept demo: ${ubCaptionMatch[1].replace(
    /^Real screenshot of the speculative concept demo for\s+/i,
    "",
  )}`;
  assert.equal((renderedCaption.match(/UB Hair Salon & Spa/g) ?? []).length, 1);
  assert.equal((renderedCaption.match(/Winter Garden/g) ?? []).length, 1);
  assert.match(renderedCaption, /^Concept demo:/);
  assert.match(renderedCaption, /sample/i);
  assert.match(renderedCaption, /Not a client/i);

  // Desktop column width widened to 1040px.
  const opStart = css.indexOf("Offer pages (/orlando/ and /promise/): editorial ledger scope (.op-*)");
  assert.ok(opStart >= 0, "globals.css missing scoped offer page section");
  const opCss = css.slice(opStart);
  assert.match(opCss, /\.op-nav\s*\{[^}]*max-width:\s*1040px;/);
  assert.match(opCss, /\.op-main,\s*\.op-footer\s*\{[^}]*max-width:\s*1040px;/);

  // Consent banner sizing, non-pill radius, privacy tap target, neutral inset focus.
  const bannerStart = css.indexOf("/* Analytics consent banner:");
  const bannerEnd = css.indexOf("/* Privacy page consent reset:");
  assert.ok(bannerStart >= 0 && bannerEnd > bannerStart, "missing consent banner CSS block");
  const bannerCss = css.slice(bannerStart, bannerEnd);
  assert.ok(!bannerCss.includes("999px"), "consent banner must not use pill radius");
  assert.match(bannerCss, /\.consent-banner-accept,\s*\.consent-banner-decline\s*\{[^}]*min-height:\s*48px;[^}]*border-radius:\s*10px;/);
  assert.match(bannerCss, /\.consent-banner-privacy\s*\{[^}]*min-height:\s*44px;/);
  assert.match(bannerCss, /outline-offset:\s*-3px;/);
});

test("public copy names Orlando, Florida only, never the neighborhood", () => {
  const banned = new RegExp(["lee", "vista"].join("\\s+"), "i");
  const walk = (dir) =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? walk(join(dir, entry.name))
        : /\.(tsx?|mjs|css|md)$/.test(entry.name)
          ? [join(dir, entry.name)]
          : [],
    );
  for (const dir of ["app", "components", "content", "lib"]) {
    for (const rel of walk(dir)) {
      assert.ok(!banned.test(read(rel)), `${rel} must not name the neighborhood`);
    }
  }
});

test("orlando and promise primary CTAs go to /apply, Calendly secondary stays", () => {
  const offer = read("content/offer.ts");
  assert.ok(offer.includes('applyHref: "/apply/"'), "offer must define applyHref");
  for (const rel of ["app/orlando/page.tsx", "app/promise/page.tsx"]) {
    const page = read(rel);
    assert.ok(
      page.includes('primaryLabel="Start with a few questions"'),
      `${rel} primary CTA label`,
    );
    assert.ok(page.includes("primaryHref={offer.applyHref}"), `${rel} primary CTA href`);
    assert.ok(!page.includes("primaryHref={offer.emailHref}"), `${rel} primary must not mailto`);
    assert.ok(page.includes("secondaryHref={offer.calendlyUrl}"), `${rel} Calendly stays`);
  }
});

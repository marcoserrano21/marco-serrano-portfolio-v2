// Custom domain gates (Dec 23, 2026): marco-serrano.com is the public
// canonical. The old Netlify subdomain must not appear in source, so
// metadata, OG, JSON-LD, sitemap, and robots can never drift back.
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

test("canonical siteUrl is the custom domain", () => {
  assert.match(read("lib/site.ts"), /export const siteUrl = "https:\/\/marco-serrano\.com";/);
});

test("old Netlify subdomain banned from all source", () => {
  assert.ok(!allSource.includes("marco-serrano.netlify.app"), "old canonical must not appear");
  assert.ok(!allSource.includes("netlify.app"), "no Netlify subdomain links in public copy");
});

test("metadata, sitemap, and robots derive from siteUrl", () => {
  assert.match(read("app/layout.tsx"), /metadataBase: new URL\(siteUrl\)/);
  assert.match(read("app/page.tsx"), /alternates: \{ canonical: `\$\{siteUrl\}\/` \}/);
  assert.match(read("app/sitemap.ts"), /url: `\$\{siteUrl\}\/`/);
  assert.match(read("app/robots.ts"), /sitemap: `\$\{siteUrl\}\/sitemap\.xml`/);
});

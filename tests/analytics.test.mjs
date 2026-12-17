// GA4 gates: one tag, privacy guard, events wired, no raw Gon text.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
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
const allSource = ["app", "components", "lib"].flatMap(walk).map(read).join("\n");

test("GA4 measurement ID defined exactly once, no GTM double-tag", () => {
  assert.equal(allSource.split("G-8X7WRBTH53").length - 1, 1);
  assert.ok(!allSource.includes("GTM-556LD42H"), "do not double-tag GTM id");
  assert.match(read("app/layout.tsx"), /googletagmanager\.com\/gtag\/js/);
  assert.match(read("app/layout.tsx"), /send_page_view: false/);
});

test("DNT and GPC guard blocks tag load and events", () => {
  assert.match(read("app/layout.tsx"), /doNotTrack/);
  assert.match(read("app/layout.tsx"), /globalPrivacyControl/);
  assert.match(read("lib/tracking.ts"), /privacyBlocked/);
});

test("SPA page_view wired with Suspense-safe analytics component", () => {
  const analytics = read("components/Analytics.tsx");
  assert.match(analytics, /usePathname/);
  assert.match(analytics, /Suspense/);
  assert.match(read("lib/tracking.ts"), /"page_view"/);
});

test("custom events wired", () => {
  for (const event of [
    "start_brief_click", "brief_submit", "pricing_view", "calendly_click",
    "email_click", "project_click", "case_study_view", "gon_question",
    "gon_chip_click", "founding_offer_click", "resume_view", "social_click",
    "theme_toggle", "music_play", "music_pause", "music_track",
  ]) {
    assert.ok(allSource.includes(`"${event}"`), `missing event ${event}`);
  }
});

test("no raw Gon question text in analytics calls", () => {
  assert.ok(!/track\("gon_question"[^)]*trimmed/.test(allSource));
  assert.match(read("components/Chat.tsx"), /track\("gon_question", \{ topic:/);
});

test("CSP allows GA hosts and keeps music hosts", () => {
  const headers = read("public/_headers");
  for (const host of [
    "www.googletagmanager.com", "www.google-analytics.com",
    "*.analytics.google.com", "audio-ssl.itunes.apple.com",
    "cdn-images.dzcdn.net", "image-cdn-fa.spotifycdn.com",
  ]) {
    assert.ok(headers.includes(host), `CSP missing ${host}`);
  }
});

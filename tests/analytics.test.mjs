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
  assert.equal(allSource.split("G-L2WZXY7VXB").length - 1, 1);
  assert.ok(!allSource.includes("G-8X7W" + "RBTH53"), "old GA4 ID must not return");
  assert.ok(!allSource.includes("GTM-556LD42H"), "do not double-tag GTM id");
  assert.match(read("lib/tracking.ts"), /googletagmanager\.com\/gtag\/js/);
  assert.match(read("lib/tracking.ts"), /send_page_view: false/);
});

test("no analytics script in initial HTML, GA4 loads only after consent", () => {
  const layout = read("app/layout.tsx");
  assert.ok(!layout.includes("googletagmanager.com"), "layout must not load GA before consent");
  assert.ok(!layout.includes("gc.zgo.at"), "layout must not load GoatCounter before consent");
  assert.match(layout, /ConsentBanner/);
  const tracking = read("lib/tracking.ts");
  assert.match(tracking, /ANALYTICS_CONSENT_KEY = "serrano-analytics-consent"/);
  assert.match(tracking, /googleTagLoaded/, "tag loads exactly once");
  assert.match(tracking, /if \(typeof window === "undefined" \|\| googleTagLoaded \|\| !hasAnalyticsConsent\(\)\) return;/);
  assert.match(tracking, /!hasAnalyticsConsent\(\)/, "pre-consent events dropped");
});

test("consent banner is accessible, decline persists, Escape only dismisses for the session", () => {
  const banner = read("components/ConsentBanner.tsx");
  assert.match(banner, /role="dialog"/);
  assert.match(banner, /aria-label="Analytics consent"/);
  assert.match(banner, /Accept analytics/);
  assert.match(banner, /Decline/);
  assert.match(banner, /storeAnalyticsConsent\("declined"\)/);
  assert.match(banner, /storeAnalyticsConsent\("accepted"\)/);
  assert.match(banner, /event\.key === "Escape"\) dismissForSession\(\)/);
  assert.ok(
    !/Escape"\) decline\(\)/.test(banner),
    "Escape must never persist a decline",
  );
  const dismissBody = banner.match(
    /function dismissForSession\(\) \{([\s\S]*?)\n  \}/,
  )?.[1];
  assert.ok(dismissBody, "dismissForSession exists");
  assert.match(dismissBody, /dismissAnalyticsBannerForSession\(\)/);
  assert.ok(
    !dismissBody.includes("storeAnalyticsConsent"),
    "session dismissal stores no consent decision",
  );
  assert.match(banner, /analyticsBannerDismissedForSession\(\)/);
  assert.match(banner, /href="\/privacy\/"/);
  assert.match(banner, /privacyBlocked\(\)/, "DNT/GPC visitors never see the banner or tag");
});

test("privacy page change-choice control clears stored consent and re-shows banner", () => {
  const tracking = read("lib/tracking.ts");
  assert.match(tracking, /export function clearAnalyticsConsent\(\)/);
  assert.match(
    tracking,
    /localStorage\.removeItem\(ANALYTICS_CONSENT_KEY\)/,
    "reset removes the stored choice",
  );
  assert.match(
    tracking,
    /sessionStorage\.removeItem\(ANALYTICS_DISMISSED_KEY\)/,
    "reset also clears any session dismissal",
  );
  assert.match(tracking, /ANALYTICS_CONSENT_RESET_EVENT/);
  const control = read("components/ConsentChoiceControl.tsx");
  assert.match(control, /Change analytics choice/);
  assert.match(control, /clearAnalyticsConsent\(\)/);
  assert.match(control, /ANALYTICS_CONSENT_RESET_EVENT/);
  assert.match(control, /aria-live="polite"/);
  assert.match(control, /privacyBlocked\(\)/, "control names the DNT/GPC state");
  const banner = read("components/ConsentBanner.tsx");
  assert.match(
    banner,
    /addEventListener\(ANALYTICS_CONSENT_RESET_EVENT/,
    "banner re-shows after a reset",
  );
  assert.match(read("app/privacy/page.tsx"), /ConsentChoiceControl/);
});

test("DNT and GPC guard blocks tag load and events", () => {
  const tracking = read("lib/tracking.ts");
  assert.match(tracking, /navigator\.doNotTrack === "1"/);
  assert.match(tracking, /navigator\.globalPrivacyControl/);
  assert.match(
    tracking,
    /readAnalyticsConsent\(\) === "accepted" && !privacyBlocked\(\)/,
    "even a stored accept never loads the tag under DNT/GPC",
  );
  const banner = read("components/ConsentBanner.tsx");
  assert.match(
    banner,
    /const onReset = \(\) => \{\s*if \(privacyBlocked\(\)\) return;/,
    "reset never re-shows the banner under DNT/GPC",
  );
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
    "apply_start", "apply_step", "apply_complete", "generate_lead", "cta_click",
  ]) {
    assert.ok(allSource.includes(`"${event}"`), `missing event ${event}`);
  }
});

test("no raw Gon question text in analytics calls", () => {
  assert.ok(!/track\("gon_question"[^)]*trimmed/.test(allSource));
  assert.ok(!/trackGonQuestion\([^)]*trimmed/.test(allSource));
  assert.match(read("lib/tracking.ts"), /track\("gon_question", \{ topic:/);
  assert.match(read("components/Chat.tsx"), /trackGonQuestion\(answer\.topic/);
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

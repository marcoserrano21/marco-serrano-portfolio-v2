// P0 (Dec 29, 2026): GA4 key-event funnel + scorecard fear reducer.
// Consent-gated, no PII, risk reversal beside the zero-clients honesty.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("key-event helpers ride the existing consent gate, no second tag", () => {
  const tracking = read("lib/tracking.ts");
  for (const event of [
    "apply_start", "apply_step", "apply_complete", "generate_lead",
    "calendly_click", "cta_click", "gon_question",
  ]) {
    assert.ok(tracking.includes(`track("${event}"`), `helper missing ${event}`);
  }
  assert.match(tracking, /KEY_EVENTS = \["generate_lead", "apply_complete", "calendly_click"\]/);
  // Helpers go through track(), which drops events without consent.
  assert.match(tracking, /if \(typeof window === "undefined" \|\| !hasAnalyticsConsent\(\)\) return;/);
  assert.equal(tracking.split("googletagmanager.com/gtag/js").length - 1, 1);
});

test("no PII in funnel params: step number, label/page, topic only", () => {
  const tracking = read("lib/tracking.ts");
  assert.match(tracking, /track\("apply_step", \{ step \}\)/);
  assert.match(tracking, /track\("calendly_click", \{ label: safeLabel\(label\), page: safePage\(page\) \}\)/);
  assert.match(tracking, /track\("cta_click", \{ label: safeLabel\(label\), page: safePage\(page\) \}\)/);
  assert.match(tracking, /track\("gon_question", \{ topic: safeLabel\(topic\) \}\)/);
  assert.ok(tracking.includes("page.split(/[?#]/)[0]"), "page param is path only, no query string");
  const chat = read("components/Chat.tsx");
  assert.match(chat, /trackGonQuestion\(answer\.topic \?\? answer\.nodeId \?\? "custom_query"\)/);
  assert.ok(!/trackGonQuestion\([^)]*trimmed/.test(chat), "never typed Gon text");
  const apply = read("app/apply/ApplyFlow.tsx");
  assert.ok(!/trackApply\w*\([^)]*(contact|answers|email|name)/.test(apply), "no form data in events");
});

test("apply funnel wired: start, step, complete only after server accepts", () => {
  const apply = read("app/apply/ApplyFlow.tsx");
  assert.match(apply, /function startFlow\(\) \{\s*trackApplyStart\(\);/);
  assert.match(apply, /trackApplyStep\(stepNum\)/);
  const successAt = apply.indexOf('setSubmitState("success")');
  const completeAt = apply.indexOf("trackApplyComplete()");
  assert.ok(successAt > -1 && completeAt > successAt, "complete fires after server success, not on click");
  assert.equal(apply.split("trackApplyComplete()").length - 1, 1, "fires exactly once in source");
});

test("delegated calendly + cta clicks carry label and page", () => {
  const analytics = read("components/Analytics.tsx");
  assert.match(analytics, /trackCalendlyClick\(label, page\)/);
  assert.match(analytics, /trackCtaClick\(label, page\)/);
  assert.match(analytics, /window\.location\.pathname/, "page is pathname, never full URL with query");
  assert.match(analytics, /data-cta/, "explicit CTA marker honored");
  assert.match(read("components/OfferPageShell.tsx"), /data-cta="primary"/);
});

test("GA4 admin doc names the three key events and the do-not-mark list", () => {
  const doc = read("docs/GA4-KEY-EVENTS.md");
  for (const event of ["generate_lead", "apply_complete", "calendly_click"]) {
    assert.ok(doc.includes(`\`${event}\``), `doc missing key event ${event}`);
  }
  assert.match(doc, /Do NOT mark/);
  for (const event of ["apply_start", "apply_step", "cta_click", "gon_question"]) {
    assert.ok(doc.includes(`\`${event}\``), `doc missing diagnostic ${event}`);
  }
  assert.match(doc, /cannot be done from code/i);
  assert.match(doc, /Custom definitions/);
});

test("fear reducer: founding risk reversal, sourced from offer.ts", () => {
  const shell = read("components/OfferPageShell.tsx");
  assert.match(shell, /export function FoundingRiskReversal/);
  assert.match(shell, /from "@\/content\/offer"/);
  assert.match(shell, /Half now \(\{half\}\), half on delivery \(\{half\}\)/);
  assert.match(shell, /within 7 days after we start, or the second half is waived/);
  assert.match(shell, /No bookings or rankings promised/);
  assert.match(shell, /founding\.priceLabel/);
  assert.match(shell, /founding\.regularPriceLabel/);
  assert.ok(!/money-back|guaranteed bookings|guaranteed rankings/i.test(shell));
});

test("fear reducer sits beside zero-clients honesty and on Proof/Promise closes", () => {
  const scorecard = read("app/scorecard/page.tsx");
  assert.match(scorecard, /Zero clients is the risk\. Here is how it stays small\./);
  // Beside the numbers: after the ledger, before the next section.
  assert.ok(
    scorecard.indexOf("op-ledger") < scorecard.indexOf("<FoundingRiskReversal") &&
      scorecard.indexOf("<FoundingRiskReversal") < scorecard.indexOf("What exists instead"),
    "risk reversal directly follows the honest numbers",
  );
  for (const page of ["app/proof/page.tsx", "app/promise/page.tsx"]) {
    const src = read(page);
    assert.match(src, /<FoundingRiskReversal heading="Small start, in writing\." \/>/);
    assert.ok(
      src.indexOf("op-close") < src.indexOf("<FoundingRiskReversal") &&
        src.indexOf("<FoundingRiskReversal") < src.lastIndexOf("<OfferCtaPair"),
      `${page}: risk reversal in the close, before the CTA pair`,
    );
  }
});

test("fear reducer styling: Deep Forest tokens, no highlighted border", () => {
  const css = read("app/globals.css");
  const block = css.match(/\.op-risk\{([^}]*)\}/)?.[1] ?? "";
  assert.match(block, /background:var\(--app-panel\)/);
  assert.match(block, /border:1px solid var\(--line\)/, "uniform hairline only");
  assert.ok(!/border-(left|top|right|bottom):/.test(block), "no accent side border");
  assert.ok(!/outline/.test(block), "no highlighted outline");
  // Fat-pill CTAs unchanged.
  assert.match(css, /\.op-btn \{[^}]*border-radius: 999px/);
  assert.match(css, /\.op-btn \{[^}]*min-height: 48px/);
});

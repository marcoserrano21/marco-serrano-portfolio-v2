import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { checkBudgets } from "../scripts/perf-budget.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("analytics page_view never carries query strings", () => {
  assert.doesNotMatch(read("components/Analytics.tsx"), /trackPageView\(query/);
  assert.match(read("lib/tracking.ts"), /page_path: safePage\(path\)/);
  assert.doesNotMatch(read("lib/tracking.ts"), /page_location: window\.location\.href/);
});

test("perf budget fails when decoded assets are missing", () => {
  const rows = checkBudgets({
    homeHtmlBytes: 1, applyHtmlBytes: 1, totalJsGzipBytes: 1,
    totalCssGzipBytes: 1, largestChunk: { file: "x", bytes: 1 },
    largestImage: { file: "x.svg", bytes: 100 }, ogImageBytes: 0,
  });
  assert.equal(rows.find((r) => r.label.startsWith("missing og")).ok, false);
  assert.equal(rows.find((r) => r.label.startsWith("missing decoded")).ok, false);
});

test("llms.txt carries no stale scorecard numbers and links apply", () => {
  const llms = read("public/llms.txt");
  assert.doesNotMatch(llms, /7 businesses contacted/);
  assert.match(llms, /marco-serrano\.com\/apply\//);
});

test("scorecard meta derives from scorecard rows", () => {
  assert.match(read("app/scorecard/page.tsx"), /rowValue\("Businesses contacted"\)/);
});

test("Locked-In metric names the shipped Train tab", () => {
  assert.match(read("content/projects.ts"), /Today \/ Train \/ Proof \/ Profile/);
});

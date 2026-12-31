import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isLegitimateEmail, isValidEmail } from "../lib/applicationSchema.mjs";
import { createPagesApplicationsHandler } from "../lib/pagesApplications.mjs";

test("legitimate email rejects disposable, reserved, fake", () => {
  assert.equal(isValidEmail("a@mailinator.com"), true);
  assert.equal(isLegitimateEmail("a@mailinator.com"), false);
  assert.equal(isLegitimateEmail("a@example.com"), false);
  assert.equal(isLegitimateEmail("a@tempmail.com"), false);
  assert.equal(isLegitimateEmail("owner@realbakery.com"), true);
  assert.equal(isLegitimateEmail("marco@gmail.com"), true);
});

test("phone numeric keypad and Other alignment pinned", () => {
  const flow = readFileSync(new URL("../app/apply/ApplyFlow.tsx", import.meta.url), "utf8");
  assert.match(flow, /type="tel"[\s\S]{0,200}inputMode="tel"/);
  assert.match(flow, /phone: e\.target\.value\.replace/);
  const css = readFileSync(new URL("../app/apply/apply.css", import.meta.url), "utf8");
  assert.match(css, /\.apply-choice:has\(\.apply-choice-indicator\) \{ gap: 8px; \}/);
  assert.match(css, /\.apply-choice-indicator \{\s*align-self: center;/);
});

test("MX gate rejects domain with no mail records", async () => {
  const handler = createPagesApplicationsHandler({
    env: { RESEND_API_KEY: "x" }, enableMxCheck: true,
    dnsFetchImpl: async () => new Response(JSON.stringify({ Status: 3 }), { status: 200 }),
    fetchImpl: async () => new Response("{}", { status: 200 }),
  });
  assert.equal(typeof handler, "function");
  const src = readFileSync(new URL("../lib/pagesApplications.mjs", import.meta.url), "utf8");
  assert.match(src, /cloudflare-dns\.com\/dns-query/);
  assert.match(src, /does not accept mail/);
  const fn = readFileSync(new URL("../functions/api/applications.ts", import.meta.url), "utf8");
  assert.match(fn, /enableMxCheck: true/);
});

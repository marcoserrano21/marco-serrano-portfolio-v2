// Endpoint and validation tests for /api/applications (Netlify Function v2).
// Dependency-free Node test suite using stubbed fetchImpl and synthetic fixtures.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  buildMailtoFallback,
  isValidEmail,
  isValidPhone,
  validateApplicationPayload,
} from "../lib/applicationSchema.mjs";
import { createApplicationsHandler } from "../netlify/functions/applications.mjs";

const NOW = Date.parse("2026-12-28T17:00:00Z");

function validPayload(overrides = {}) {
  return {
    startedAt: NOW - 45_000,
    hp: "",
    contact: {
      name: "Jordan Rivera",
      business: "Rivera Bakehouse",
      email: "jordan@example.com",
      phone: "(407) 555-0248",
      preferred: "Text",
      preferredOther: "",
      consent: true,
    },
    answers: {
      q1: { who: "My business", text: "Fresh sourdough and coffee for Orlando commuters.", area: "Orlando" },
      q2: { none: false, website: "https://example.com", google: "", social: "@riverabakehouse", other: "", tools: "Square" },
      q3: { picked: ["Google / Maps", "Social media"], other: "" },
      q4: { picked: ["Buy or order"], text: "They DM us instead of ordering online." },
      q5: { picked: ["No prices / unclear offer"], other: "", text: "Menu pricing is buried." },
      q6: { text: "Updated Instagram bio once.", handler: "Owner", reply: "Same day" },
      q7: { tracked: ["Inquiries", "Sales / orders"], other: "", inquiries: "45", value: "28" },
      q8: { text: "Regular Saturday morning crowd and Google reviews.", constraints: "Keep logo" },
      q9: { picked: ["Clearer website", "Research: what to fix first"], other: "" },
      q10: "Twenty more online pre-orders a week.",
      q11: { when: "Within a month", decider: "I can decide", budget: "Yes", deadline: "", access: "Ready to share" },
      q12: "Saturday mornings are busiest.",
    },
    social: {
      platforms: ["Instagram"],
      platformOther: "",
      handle: "@riverabakehouse",
      link: "instagram.com/riverabakehouse",
      rhythm: "Weekly",
    },
    ...overrides,
  };
}

function makeReq(body, opts = {}) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "x-nf-client-connection-ip": opts.ip || "203.0.113.10",
    ...(opts.headers || {}),
  });
  const method = opts.method || "POST";
  return new Request(opts.url || "https://marco-serrano.com/api/applications", {
    method,
    headers,
    ...(method === "GET" || method === "HEAD" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
}

test("phone and email validation rejects obvious fakes and malformed inputs", () => {
  assert.equal(isValidEmail("owner@example.com"), true);
  assert.equal(isValidEmail("bad email@example.com"), false);
  assert.equal(isValidEmail("a..b@example.com"), false);
  assert.equal(isValidEmail("owner@domain"), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.com`), false);

  assert.equal(isValidPhone("(407) 555-0248"), true);
  assert.equal(isValidPhone("+1 407 823 4190"), true);
  assert.equal(isValidPhone("1111111111"), false);
  assert.equal(isValidPhone("000-000-0000"), false);
  assert.equal(isValidPhone("1234567890"), false);
  assert.equal(isValidPhone("407-555-0123"), false);
  assert.equal(isValidPhone("12345"), false);
  assert.equal(isValidPhone("1234567890123456"), false);
});

test("validation enforces field limits, enum whitelist, consent, honeypot, and 8s min fill", () => {
  assert.equal(validateApplicationPayload(validPayload(), { nowMs: NOW }).ok, true);

  // Honeypot
  const hpRes = validateApplicationPayload(validPayload({ hp: "spam-bot" }), { nowMs: NOW });
  assert.equal(hpRes.ok, false);
  assert.equal(hpRes.code, "invalid_submission");

  // Fill too fast (<8s)
  const fastRes = validateApplicationPayload(validPayload({ startedAt: NOW - 5000 }), { nowMs: NOW });
  assert.equal(fastRes.ok, false);
  assert.equal(fastRes.code, "too_fast");

  // Name > 80 chars
  const pName = validPayload();
  pName.contact.name = "A".repeat(81);
  assert.equal(validateApplicationPayload(pName, { nowMs: NOW }).code, "invalid_name");

  // Consent required
  const pConsent = validPayload();
  pConsent.contact.consent = false;
  assert.equal(validateApplicationPayload(pConsent, { nowMs: NOW }).code, "consent_required");

  // Notes > 500 chars
  const pNotes = validPayload();
  pNotes.answers.q12 = "x".repeat(501);
  assert.equal(validateApplicationPayload(pNotes, { nowMs: NOW }).code, "invalid_q12");

  // Address / area > 200 chars
  const pArea = validPayload();
  pArea.answers.q1.area = "x".repeat(201);
  assert.equal(validateApplicationPayload(pArea, { nowMs: NOW }).code, "invalid_q1");

  // Enum whitelist check
  const pEnum = validPayload();
  pEnum.answers.q3.picked = ["Carrier pigeon"];
  assert.equal(validateApplicationPayload(pEnum, { nowMs: NOW }).code, "invalid_q3");

  const pQ9 = validPayload();
  pQ9.answers.q9.picked = ["Invented option"];
  assert.equal(validateApplicationPayload(pQ9, { nowMs: NOW }).code, "invalid_q9");
});

test("endpoint rejects wrong method, non-JSON, cross-origin, and oversized payload", async () => {
  const handler = createApplicationsHandler({ env: {}, now: () => NOW });

  assert.equal((await handler(makeReq(validPayload(), { method: "GET" }))).status, 405);
  assert.equal(
    (await handler(makeReq(validPayload(), { headers: { "Content-Type": "text/plain" } }))).status,
    415,
  );
  assert.equal(
    (await handler(makeReq(validPayload(), { headers: { Origin: "https://evil.example" } }))).status,
    403,
  );
  assert.equal(
    (await handler(makeReq(JSON.stringify({ pad: "x".repeat(33_000) })))).status,
    413,
  );
});

test("endpoint returns honest 503 when RESEND_API_KEY is unset", async () => {
  const handler = createApplicationsHandler({ env: {}, now: () => NOW });
  const res = await handler(makeReq(validPayload()));
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.error, "delivery_not_configured");
});

test("endpoint enforces per-IP cooldown and rate limit", async () => {
  let clock = NOW;
  const handler = createApplicationsHandler({
    env: {},
    now: () => clock,
  });

  // First attempt hits 503 (unconfigured) but records cooldown
  const r1 = await handler(makeReq(validPayload({ startedAt: clock - 20_000 }), { ip: "198.51.100.5" }));
  assert.equal(r1.status, 503);

  // Immediate repeat hits 429 cooldown
  clock += 5_000;
  const r2 = await handler(makeReq(validPayload({ startedAt: clock - 20_000 }), { ip: "198.51.100.5" }));
  assert.equal(r2.status, 429);
  assert.equal((await r2.json()).error, "rate_limited");
  assert.ok(Number(r2.headers.get("Retry-After")) > 0);

  // Different IP is unaffected
  const r3 = await handler(makeReq(validPayload({ startedAt: clock - 20_000 }), { ip: "198.51.100.6" }));
  assert.equal(r3.status, 503);
});

test("endpoint delivers via Resend and forwards signed HMAC copy to Virtual Office", async () => {
  const calls = [];
  const voSecret = "vo-test-signing-secret";
  const handler = createApplicationsHandler({
    env: {
      RESEND_API_KEY: "re_test_key_fixture",
      APPLY_FROM_EMAIL: "Serrano Signal <apply@marco-serrano.com>",
      VO_APPLICATIONS_URL: "https://vo.example/api/applications/intake",
      VO_APPLICATIONS_TOKEN: voSecret,
    },
    now: () => NOW,
    idFn: () => "app-test-001",
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ id: "ok" }), { status: 200 });
    },
  });

  const res = await handler(makeReq(validPayload()));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { ok: true, id: "app-test-001", warnings: [] });
  assert.equal(calls.length, 2);

  // Verify Resend call
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const emailBody = JSON.parse(calls[0].init.body);
  assert.deepEqual(emailBody.to, ["hello@serranosignal.com"]);
  assert.equal(emailBody.reply_to, "jordan@example.com");
  assert.match(emailBody.text, /Rivera Bakehouse/);

  // Verify VO HMAC signature
  assert.equal(calls[1].url, "https://vo.example/api/applications/intake");
  const sigHeader = calls[1].init.headers["x-apply-signature"];
  const m = /^t=(\d+),v1=([a-f0-9]{64})$/.exec(sigHeader);
  assert.ok(m, `unexpected signature header: ${sigHeader}`);
  const expected = createHmac("sha256", voSecret)
    .update(`${m[1]}.${calls[1].init.body}`)
    .digest("hex");
  assert.equal(m[2], expected);
});

test("endpoint succeeds with warning when VO forwarding fails, and 502 when Resend fails", async () => {
  const voFailHandler = createApplicationsHandler({
    env: {
      RESEND_API_KEY: "re_test_key_fixture",
      VO_APPLICATIONS_URL: "https://vo.example/api/applications/intake",
      VO_APPLICATIONS_TOKEN: "vo-test-signing-secret",
    },
    now: () => NOW,
    idFn: () => "app-test-002",
    fetchImpl: async (url) =>
      url.includes("resend.com")
        ? new Response("{}", { status: 200 })
        : new Response("down", { status: 503 }),
  });

  const r1 = await voFailHandler(makeReq(validPayload()));
  assert.equal(r1.status, 200);
  const b1 = await r1.json();
  assert.deepEqual(b1.warnings, ["queue_forwarding_failed"]);

  const resendFailHandler = createApplicationsHandler({
    env: { RESEND_API_KEY: "re_test_key_fixture" },
    now: () => NOW,
    fetchImpl: async () => new Response("err", { status: 500 }),
  });

  const r2 = await resendFailHandler(makeReq(validPayload()));
  assert.equal(r2.status, 502);
  assert.equal((await r2.json()).error, "delivery_failed");
});

test("mailto fallback preserves answers and points to hello@serranosignal.com", () => {
  const href = buildMailtoFallback({
    contact: { name: "Jordan", business: "Bakehouse", email: "jordan@example.com", phone: "407-555-0248", preferred: "Text" },
    summaryLines: ["What you sell: Bread and coffee"],
  });
  assert.match(href, /^mailto:hello@serranosignal\.com\?subject=/);
  assert.match(decodeURIComponent(href), /Bread and coffee/);
});

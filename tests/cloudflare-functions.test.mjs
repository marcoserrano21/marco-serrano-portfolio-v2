// Tests for Cloudflare Pages Functions handlers (/api/applications, /api/brief)
// and brief schema validation. Dependency-free Node test suite with stubbed fetchImpl.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { createBriefHandler } from "../lib/briefHandler.mjs";
import {
  formatBriefEmailHtml,
  formatBriefEmailText,
  validateBriefPayload,
} from "../lib/briefSchema.mjs";
import { createPagesApplicationsHandler } from "../lib/pagesApplications.mjs";

const NOW = Date.parse("2026-12-28T17:00:00Z");

// Synthetic fixture matching tests/apply-endpoint.test.mjs payload shape.
function validApplicationPayload(overrides = {}) {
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

function validBriefPayload(overrides = {}) {
  return {
    name: "Alex Morgan",
    email: "alex@example.com",
    startingPoint: "discovery",
    timeline: "Next month",
    link: "https://example.com",
    problem: "Visitors check pricing and drop off before booking a call.",
    botField: "",
    consent: true,
    startedAt: NOW - 10_000,
    ...overrides,
  };
}

function makeReq(url, body, opts = {}) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "CF-Connecting-IP": opts.ip || "203.0.113.10",
    ...(opts.headers || {}),
  });
  const method = opts.method || "POST";
  return new Request(url, {
    method,
    headers,
    ...(method === "GET" || method === "HEAD" || method === "OPTIONS"
      ? {}
      : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
}

const APP_URL = "https://marco-serrano.com/api/applications";
const BRIEF_URL = "https://marco-serrano.com/api/brief";

test("pages applications: rejects 405, 415, 403 origin, 413 payload, 400 invalid JSON, handles OPTIONS 204", async () => {
  const handler = createPagesApplicationsHandler({ env: {}, now: () => NOW });

  assert.equal((await handler(makeReq(APP_URL, {}, { method: "OPTIONS", headers: { Origin: "https://marco-serrano.com" } }))).status, 204);
  assert.equal((await handler(makeReq(APP_URL, validApplicationPayload(), { method: "GET" }))).status, 405);
  assert.equal(
    (await handler(makeReq(APP_URL, validApplicationPayload(), { headers: { "Content-Type": "text/plain" } }))).status,
    415,
  );
  const badOrigin = await handler(makeReq(APP_URL, validApplicationPayload(), { headers: { Origin: "https://evil.example" } }));
  assert.equal(badOrigin.status, 403);
  assert.equal((await badOrigin.json()).error, "forbidden_origin");

  assert.equal(
    (await handler(makeReq(APP_URL, JSON.stringify({ pad: "x".repeat(33_000) })))).status,
    413,
  );
  assert.equal((await handler(makeReq(APP_URL, "{not-json"))).status, 400);
});

test("pages applications: returns 503 when unconfigured, validation error on bad payload, and 429 cooldown", async () => {
  let clock = NOW;
  const handler = createPagesApplicationsHandler({ env: {}, now: () => clock });

  const unconf = await handler(makeReq(APP_URL, validApplicationPayload(), { ip: "198.51.100.1" }));
  assert.equal(unconf.status, 503);
  assert.equal((await unconf.json()).error, "delivery_not_configured");

  // Repeat immediately from same CF-Connecting-IP triggers 429 cooldown
  clock += 5_000;
  const limited = await handler(makeReq(APP_URL, validApplicationPayload({ startedAt: clock - 20_000 }), { ip: "198.51.100.1" }));
  assert.equal(limited.status, 429);
  assert.equal((await limited.json()).error, "rate_limited");
  assert.ok(Number(limited.headers.get("Retry-After")) > 0);

  // Validation error on distinct IP
  const invalidPayload = validApplicationPayload({ startedAt: clock - 20_000 });
  invalidPayload.contact.consent = false;
  const invalid = await handler(makeReq(APP_URL, invalidPayload, { ip: "198.51.100.2" }));
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error, "consent_required");
});

test("pages applications: sends Resend email and VO HMAC signature header via runtime env", async () => {
  const calls = [];
  const voSecret = "vo-test-signing-secret";
  const handler = createPagesApplicationsHandler({
    now: () => NOW,
    idFn: () => "app-cf-001",
    hmacHex: (secret, message) => createHmac("sha256", secret).update(message).digest("hex"),
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ id: "ok" }), { status: 200 });
    },
  });

  const runtimeEnv = {
    RESEND_API_KEY: "re_test_key_fixture",
    VO_APPLICATIONS_URL: "https://vo.example/api/applications/intake",
    VO_APPLICATIONS_TOKEN: voSecret,
  };

  const res = await handler(makeReq(APP_URL, validApplicationPayload()), runtimeEnv);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, id: "app-cf-001", warnings: [] });
  assert.equal(calls.length, 2);

  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const emailBody = JSON.parse(calls[0].init.body);
  assert.equal(emailBody.from, "Serrano Signal <apply@marco-serrano.com>");
  assert.deepEqual(emailBody.to, ["hello@serranosignal.com"]);
  assert.equal(emailBody.reply_to, "jordan@example.com");
  assert.equal(emailBody.subject, "New application: Rivera Bakehouse");

  assert.equal(calls[1].url, "https://vo.example/api/applications/intake");
  const sigHeader = calls[1].init.headers["x-apply-signature"];
  const match = /^t=(\d+),v1=([a-f0-9]{64})$/.exec(sigHeader);
  assert.ok(match, `unexpected x-apply-signature: ${sigHeader}`);
  const expectedSig = createHmac("sha256", voSecret)
    .update(`${match[1]}.${calls[1].init.body}`)
    .digest("hex");
  assert.equal(match[2], expectedSig);
});

test("pages applications: adds queue_forwarding_failed warning on VO failure and 502 on Resend failure", async () => {
  const voFailHandler = createPagesApplicationsHandler({
    env: {
      RESEND_API_KEY: "re_test_key_fixture",
      VO_APPLICATIONS_URL: "https://vo.example/api/applications/intake",
      VO_APPLICATIONS_TOKEN: "vo-test-signing-secret",
    },
    now: () => NOW,
    idFn: () => "app-cf-002",
    hmacHex: () => "a".repeat(64),
    fetchImpl: async (url) =>
      url.includes("resend.com")
        ? new Response("{}", { status: 200 })
        : new Response("down", { status: 503 }),
  });

  const r1 = await voFailHandler(makeReq(APP_URL, validApplicationPayload()));
  assert.equal(r1.status, 200);
  assert.deepEqual((await r1.json()).warnings, ["queue_forwarding_failed"]);

  const resendFailHandler = createPagesApplicationsHandler({
    env: { RESEND_API_KEY: "re_test_key_fixture" },
    now: () => NOW,
    fetchImpl: async () => new Response("err", { status: 500 }),
  });

  const r2 = await resendFailHandler(makeReq(APP_URL, validApplicationPayload()));
  assert.equal(r2.status, 502);
  assert.equal((await r2.json()).error, "delivery_failed");
});

test("brief schema: validates consent, honeypot, too-fast fill, enum, problem length, and escapes HTML", () => {
  const okRes = validateBriefPayload(validBriefPayload(), { nowMs: NOW });
  assert.equal(okRes.ok, true);

  assert.equal(validateBriefPayload(validBriefPayload({ consent: false }), { nowMs: NOW }).code, "consent_required");
  assert.equal(validateBriefPayload(validBriefPayload({ botField: "spam" }), { nowMs: NOW }).code, "invalid_submission");
  assert.equal(validateBriefPayload(validBriefPayload({ startedAt: NOW - 1500 }), { nowMs: NOW }).code, "too_fast");
  assert.equal(validateBriefPayload(validBriefPayload({ startingPoint: "enterprise" }), { nowMs: NOW }).code, "invalid_starting_point");
  assert.equal(validateBriefPayload(validBriefPayload({ email: "not-an-email" }), { nowMs: NOW }).code, "invalid_email");
  assert.equal(validateBriefPayload(validBriefPayload({ problem: "Too short" }), { nowMs: NOW }).code, "invalid_problem");
  assert.equal(validateBriefPayload(validBriefPayload({ problem: "x".repeat(501) }), { nowMs: NOW }).code, "invalid_problem");
  assert.equal(validateBriefPayload(validBriefPayload({ link: "not a link" }), { nowMs: NOW }).code, "invalid_link");

  const xssRes = validateBriefPayload(
    validBriefPayload({ name: '<script>alert("x")</script>', problem: "Need help with <b>checkout</b> & pricing flow." }),
    { nowMs: NOW },
  );
  assert.equal(xssRes.ok, true);
  const html = formatBriefEmailHtml(xssRes.value, "brief-1", new Date(NOW).toISOString());
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&lt;b&gt;checkout&lt;/b&gt; &amp; pricing flow."));
  const text = formatBriefEmailText(xssRes.value, "brief-1", new Date(NOW).toISOString());
  assert.match(text, /New Serrano Signal Brief/);
});

test("brief handler: returns 503 when unconfigured, delivers to Resend with hello@ and reply_to, and 502 on failure", async () => {
  const unconf = createBriefHandler({ env: {}, now: () => NOW });
  assert.equal((await unconf(makeReq(BRIEF_URL, validBriefPayload(), { method: "GET" }))).status, 405);
  assert.equal((await unconf(makeReq(BRIEF_URL, validBriefPayload(), { headers: { Origin: "https://evil.example" } }))).status, 403);
  assert.equal((await unconf(makeReq(BRIEF_URL, JSON.stringify({ pad: "x".repeat(17_000) })))).status, 413);

  const r503 = await unconf(makeReq(BRIEF_URL, validBriefPayload()));
  assert.equal(r503.status, 503);
  assert.equal((await r503.json()).error, "delivery_not_configured");

  const calls = [];
  const okHandler = createBriefHandler({
    now: () => NOW,
    idFn: () => "brief-cf-001",
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ id: "ok" }), { status: 200 });
    },
  });

  const rOk = await okHandler(makeReq(BRIEF_URL, validBriefPayload()), { RESEND_API_KEY: "re_test_key_fixture" });
  assert.equal(rOk.status, 200);
  assert.deepEqual(await rOk.json(), { ok: true, id: "brief-cf-001" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const emailBody = JSON.parse(calls[0].init.body);
  assert.equal(emailBody.from, "Serrano Signal <apply@marco-serrano.com>");
  assert.deepEqual(emailBody.to, ["hello@serranosignal.com"]);
  assert.equal(emailBody.reply_to, "alex@example.com");
  assert.equal(emailBody.subject, "Serrano Signal brief: Discovery");
  assert.match(emailBody.text, /Visitors check pricing/);

  const failHandler = createBriefHandler({
    env: { RESEND_API_KEY: "re_test_key_fixture" },
    now: () => NOW,
    fetchImpl: async () => new Response("err", { status: 500 }),
  });
  const r502 = await failHandler(makeReq(BRIEF_URL, validBriefPayload()));
  assert.equal(r502.status, 502);
  assert.equal((await r502.json()).error, "delivery_failed");
});

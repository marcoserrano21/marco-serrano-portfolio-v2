// Runtime-agnostic Cloudflare Pages Function handler for POST /api/applications.
// Replicates netlify/functions/applications.mjs behavior without node:crypto or
// process dependencies so it runs cleanly on Cloudflare Workers/Pages isolates.
// Rate limit is in-memory best-effort per warm isolate. Zero secrets or PII logged.

import {
  formatApplicationEmailHtml,
  formatApplicationEmailText,
  LIMITS,
  validateApplicationPayload,
  emailDomain,
} from "./applicationSchema.mjs";

const COOLDOWN_MS = 30 * 1000;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const ALLOWED_PROD_ORIGINS = new Set([
  "https://marco-serrano.com",
  "https://www.marco-serrano.com",
]);

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function getClientIp(req) {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf && cf.trim()) return cf.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff && xff.trim()) return xff.split(",")[0].trim();
  const real = req.headers.get("client-ip");
  if (real && real.trim()) return real.trim();
  return "unknown";
}

function checkSameOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return { ok: true, corsHeaders: {} };
  let reqOrigin = "";
  try {
    reqOrigin = new URL(req.url).origin;
  } catch {
    reqOrigin = "";
  }
  const allowed = origin === reqOrigin || ALLOWED_PROD_ORIGINS.has(origin);
  if (!allowed) return { ok: false, corsHeaders: {} };
  return {
    ok: true,
    corsHeaders: {
      "Access-Control-Allow-Origin": origin,
      Vary: "Origin",
    },
  };
}

async function readTextWithLimit(req, maxBytes) {
  const declared = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return { ok: false, tooLarge: true };
  }
  if (!req.body) return { ok: true, text: "" };
  const reader = req.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        return { ok: false, tooLarge: true };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(out) };
}

async function defaultHmacHex(secret, message) {
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function createPagesApplicationsHandler(deps = {}) {
  const env = deps.env ?? {};
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const nowFn = deps.now ?? (() => Date.now());
  const idFn = deps.idFn ?? (() => `app-${globalThis.crypto.randomUUID().slice(0, 12)}`);
  const hmacHexFn = deps.hmacHex ?? defaultHmacHex;
  const ipState = new Map();
  const dnsFetch = deps.dnsFetchImpl ?? globalThis.fetch;
  const mxCheckEnabled = deps.enableMxCheck === true;
  // Legitimate-email gate: domain must publish MX (or A fallback) records.
  // DNS-over-HTTPS via Cloudflare, free, no key. Network failure fails open
  // (disposable/reserved rejection in schema still applies) so a DNS outage
  // never blocks a real applicant; NXDOMAIN / no-mail records reject.
  async function domainAcceptsMail(domain) {
    try {
      for (const type of ["MX", "A"]) {
        const res = await dnsFetch(
          `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
          { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(4000) },
        );
        if (!res || !res.ok) return true;
        const data = await res.json();
        if (data.Status === 3) return false; // NXDOMAIN: domain does not exist
        const answers = Array.isArray(data.Answer) ? data.Answer : [];
        // Null MX ("0 .") means domain explicitly accepts no mail.
        const usable = answers.filter((a) => !(type === "MX" && /^0\s+\.?$/.test(String(a.data || "").trim())));
        if (usable.length > 0) return true;
      }
      return false;
    } catch { return true; }
  }

  function pruneAndCheckRateLimit(ip, nowMs) {
    if (ipState.size > 500) {
      for (const [key, list] of ipState) {
        const fresh = list.filter((ts) => nowMs - ts < WINDOW_MS);
        if (fresh.length === 0) ipState.delete(key);
        else ipState.set(key, fresh);
      }
    }
    const history = (ipState.get(ip) || []).filter((ts) => nowMs - ts < WINDOW_MS);
    if (history.length > 0) {
      const last = history[history.length - 1];
      if (nowMs - last < COOLDOWN_MS) {
        const retryAfter = Math.max(1, Math.ceil((COOLDOWN_MS - (nowMs - last)) / 1000));
        return { allowed: false, retryAfter };
      }
    }
    if (history.length >= MAX_PER_WINDOW) {
      const oldest = history[0];
      const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (nowMs - oldest)) / 1000));
      return { allowed: false, retryAfter };
    }
    return { allowed: true, history };
  }

  return async function pagesApplicationsHandler(req, runtimeEnv) {
    const activeEnv = runtimeEnv ?? env;
    const originCheck = checkSameOrigin(req);
    if (!originCheck.ok) {
      return jsonResponse({ error: "forbidden_origin" }, 403);
    }
    const cors = originCheck.corsHeaders;

    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Cache-Control": "no-store",
        },
      });
    }

    if (req.method !== "POST") {
      return jsonResponse(
        { error: "method_not_allowed" },
        405,
        { ...cors, Allow: "POST" },
      );
    }

    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      return jsonResponse({ error: "unsupported_media_type" }, 415, cors);
    }

    const rawRes = await readTextWithLimit(req, LIMITS.maxPayloadBytes);
    if (!rawRes.ok) {
      return jsonResponse({ error: "payload_too_large" }, 413, cors);
    }

    let payload;
    try {
      payload = JSON.parse(rawRes.text);
    } catch {
      return jsonResponse({ error: "invalid_json" }, 400, cors);
    }

    const nowMs = nowFn();
    const ip = getClientIp(req);
    const rate = pruneAndCheckRateLimit(ip, nowMs);
    if (!rate.allowed) {
      return jsonResponse(
        { error: "rate_limited", retryAfter: rate.retryAfter },
        429,
        { ...cors, "Retry-After": String(rate.retryAfter) },
      );
    }

    // Record attempt timestamp before downstream delivery to blunt rapid spam bursts.
    ipState.set(ip, [...rate.history, nowMs]);

    const validation = validateApplicationPayload(payload, { nowMs, minFillMs: LIMITS.minFillMs });
    if (!validation.ok) {
      return jsonResponse(
        { error: validation.code, field: validation.field, message: validation.message },
        validation.status,
        cors,
      );
    }

    if (mxCheckEnabled) {
      const domain = emailDomain(validation.value.contact.email);
      if (domain && !(await domainAcceptsMail(domain))) {
        return jsonResponse(
          { error: "invalid_email", field: "contact.email", message: "That email domain does not accept mail. Please use a real email address." },
          400, cors,
        );
      }
    }

    const resendKey = activeEnv.RESEND_API_KEY;
    if (!resendKey || typeof resendKey !== "string" || !resendKey.trim()) {
      return jsonResponse({ error: "delivery_not_configured" }, 503, cors);
    }

    const applicationId = idFn();
    const submittedAt = new Date(nowMs).toISOString();
    const validated = validation.value;
    const fromEmail =
      (activeEnv.APPLY_FROM_EMAIL && activeEnv.APPLY_FROM_EMAIL.trim()) ||
      "Serrano Signal <apply@marco-serrano.com>";
    const toEmail =
      (activeEnv.APPLY_TO_EMAIL && activeEnv.APPLY_TO_EMAIL.trim()) || "hello@serranosignal.com";
    const subjectLabel = (validated.contact.business || validated.contact.name).replace(/[\r\n]+/g, " ");

    let resendRes;
    try {
      resendRes = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: validated.contact.email,
          subject: `New application: ${subjectLabel}`,
          text: formatApplicationEmailText(validated, applicationId, submittedAt),
          html: formatApplicationEmailHtml(validated, applicationId, submittedAt),
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      console.error("applications: resend request failed");
      return jsonResponse({ error: "delivery_failed" }, 502, cors);
    }

    if (!resendRes || !resendRes.ok) {
      console.error(`applications: resend returned ${resendRes ? resendRes.status : "no_response"}`);
      return jsonResponse({ error: "delivery_failed" }, 502, cors);
    }

    // Optional Virtual Office forwarding (non-authoritative; email leg wins).
    const warnings = [];
    const voUrl = activeEnv.VO_APPLICATIONS_URL?.trim();
    const voToken = activeEnv.VO_APPLICATIONS_TOKEN?.trim();
    if (voUrl && voToken) {
      try {
        const voBody = JSON.stringify({
          id: applicationId,
          submittedAt,
          contact: validated.contact,
          answers: validated.answers,
          social: validated.social,
        });
        const ts = Math.floor(nowMs / 1000);
        const sig = await hmacHexFn(voToken, `${ts}.${voBody}`);
        const voRes = await fetchImpl(voUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-apply-signature": `t=${ts},v1=${sig}`,
          },
          body: voBody,
          signal: AbortSignal.timeout(6000),
        });
        if (!voRes || !voRes.ok) {
          console.error(`applications: vo forwarding returned ${voRes ? voRes.status : "no_response"}`);
          warnings.push("queue_forwarding_failed");
        }
      } catch {
        console.error("applications: vo forwarding failed");
        warnings.push("queue_forwarding_failed");
      }
    }

    return jsonResponse({ ok: true, id: applicationId, warnings }, 200, cors);
  };
}

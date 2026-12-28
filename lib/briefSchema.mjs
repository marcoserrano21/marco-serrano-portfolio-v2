// Shared short Brief schema, validator, and email formatters.
// Used by lib/briefHandler.mjs (Cloudflare Pages POST /api/brief) and tests.
// No em dashes anywhere in copy.

import { isValidEmail, looksLikeLink, stripControlChars } from "./applicationSchema.mjs";

export const BRIEF_STARTING_POINTS = ["discovery", "design", "launch", "not-sure"];

export const BRIEF_STARTING_POINT_LABELS = {
  discovery: "Discovery",
  design: "Design",
  launch: "Launch",
  "not-sure": "Not sure",
};

export const BRIEF_LIMITS = {
  name: 80,
  email: 254,
  timeline: 80,
  link: 254,
  problemMin: 10,
  problemMax: 500,
  minFillMs: 3000,
  maxPayloadBytes: 16384,
};

function fail(code, field, message, status = 400) {
  return { ok: false, status, code, field, message };
}

function asObj(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

export function validateBriefPayload(payload, opts = {}) {
  const nowMs = Number.isFinite(opts.nowMs) ? opts.nowMs : Date.now();
  const minFillMs = Number.isFinite(opts.minFillMs) ? opts.minFillMs : BRIEF_LIMITS.minFillMs;

  const root = asObj(payload);
  if (!root) return fail("invalid_json", "body", "Brief must be a JSON object.");

  const botField = root.botField ?? "";
  if (typeof botField !== "string" || botField.trim() !== "") {
    return fail("invalid_submission", "botField", "Submission rejected.");
  }

  const startedAt = Number(root.startedAt);
  if (!Number.isFinite(startedAt) || startedAt <= 0 || startedAt > nowMs + 5000) {
    return fail("too_fast", "startedAt", "Please take a moment and submit again.");
  }
  if (nowMs - startedAt < minFillMs) {
    return fail("too_fast", "startedAt", "Please take a moment and submit again.");
  }

  const name = stripControlChars(root.name);
  if (!name || name.length > BRIEF_LIMITS.name) {
    return fail("invalid_name", "name", "Add your name (80 characters max).");
  }

  const email = stripControlChars(root.email);
  if (!isValidEmail(email)) {
    return fail("invalid_email", "email", "Add a valid email address.");
  }

  const startingPoint = stripControlChars(root.startingPoint);
  if (!BRIEF_STARTING_POINTS.includes(startingPoint)) {
    return fail("invalid_starting_point", "startingPoint", "Pick a valid starting point.");
  }

  const timeline = stripControlChars(root.timeline);
  if (!timeline || timeline.length > BRIEF_LIMITS.timeline) {
    return fail("invalid_timeline", "timeline", "Add a rough timeline (80 characters max).");
  }

  const link = stripControlChars(root.link ?? "");
  if (link.length > BRIEF_LIMITS.link) {
    return fail("invalid_link", "link", "Link must be 254 characters or less.");
  }
  if (link && !looksLikeLink(link)) {
    return fail("invalid_link", "link", "That link looks incomplete.");
  }

  const problem = stripControlChars(root.problem);
  if (problem.length < BRIEF_LIMITS.problemMin || problem.length > BRIEF_LIMITS.problemMax) {
    return fail(
      "invalid_problem",
      "problem",
      `Describe the problem in ${BRIEF_LIMITS.problemMin} to ${BRIEF_LIMITS.problemMax} characters.`,
    );
  }

  if (root.consent !== true) {
    return fail("consent_required", "consent", "Please agree so Marco can reply by email.");
  }

  return {
    ok: true,
    value: {
      name,
      email,
      startingPoint,
      startingPointLabel: BRIEF_STARTING_POINT_LABELS[startingPoint],
      timeline,
      link,
      problem,
      consent: true,
    },
  };
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatBriefEmailText(data, briefId, submittedAt) {
  const label = data.startingPointLabel || BRIEF_STARTING_POINT_LABELS[data.startingPoint] || data.startingPoint;
  return [
    "New Serrano Signal Brief",
    `ID: ${briefId}`,
    `Submitted: ${submittedAt}`,
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Starting point: ${label}`,
    `Timeline: ${data.timeline}`,
    data.link ? `Link: ${data.link}` : null,
    "Consent: Yes (reply to this brief by email)",
    "",
    "The problem:",
    data.problem,
  ]
    .filter((line) => line !== null)
    .join("\n")
    .trim();
}

export function formatBriefEmailHtml(data, briefId, submittedAt) {
  const label = data.startingPointLabel || BRIEF_STARTING_POINT_LABELS[data.startingPoint] || data.startingPoint;
  const rows = [
    ["Name", data.name],
    ["Email", data.email],
    ["Starting point", label],
    ["Timeline", data.timeline],
    ...(data.link ? [["Link", data.link]] : []),
    ["Consent", "Yes (reply to this brief by email)"],
  ]
    .map(([k, v]) => {
      const valueHtml =
        k === "Email"
          ? `<a href="mailto:${escapeHtml(v)}">${escapeHtml(v)}</a>`
          : escapeHtml(v);
      return `<tr><th style="text-align:left;vertical-align:top;padding:8px 12px 8px 0;border-top:1px solid #e2ded4;color:#55534e;font-size:13px;width:150px">${escapeHtml(k)}</th><td style="vertical-align:top;padding:8px 0;border-top:1px solid #e2ded4;color:#141416;font-size:14px">${valueHtml}</td></tr>`;
    })
    .join("");

  return `<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;background:#f7f6f3;color:#141416;margin:0;padding:24px">
<div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2ded4;border-radius:12px;padding:24px">
<h1 style="font-size:20px;margin:0 0 6px">New Brief</h1>
<p style="color:#55534e;font-size:13px;margin:0 0 18px">ID: ${escapeHtml(briefId)} · ${escapeHtml(submittedAt)}</p>
<table style="width:100%;border-collapse:collapse;margin-bottom:18px">${rows}</table>
<div style="border-top:1px solid #e2ded4;padding-top:14px">
<p style="color:#55534e;font-size:13px;margin:0 0 6px;font-weight:600">The problem</p>
<p style="color:#141416;font-size:14px;margin:0;white-space:pre-wrap">${escapeHtml(data.problem)}</p>
</div>
</div></body></html>`;
}

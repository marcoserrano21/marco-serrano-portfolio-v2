// Returning-visitor memory (P2). Non-PII only, on this device only.
// Stored: visited flag, last Gon topic (allowlisted), selected service
// door (allowlisted). Never name, email, phone, answers, or typed text.
// Consent rule: if analytics consent is declined, or the browser sends
// Do Not Track / Global Privacy Control, nothing is read or written and
// any stored value is cleared by the caller. Plain .mjs so node --test
// can import it directly; types live in personalization.d.ts.

export const VISITOR_STORAGE_KEY = "serrano-visitor-v1";

export const SERVICE_DOORS = ["websites", "marketing", "analytics"];

export const SERVICE_DOOR_LABELS = {
  websites: "Websites",
  marketing: "Marketing",
  analytics: "Analytics and numbers",
};

// Apply Q9 prefill for each door. Must stay inside Q9_OPTIONS in
// lib/applicationSchema.mjs; the P2 test pins that.
export const SERVICE_DOOR_APPLY_PREFILL = {
  websites: "Clearer website",
  marketing: "Google / Maps visibility",
  analytics: "Research: what to fix first",
};

// Topics Gon may remember. Pricing topics are deliberately absent so a
// returning greeting never leads with prices.
export const REMEMBERED_TOPICS = [
  "websites",
  "marketing",
  "analytics",
  "services",
  "work",
  "proof",
  "personal",
  "about",
];

export function canPersistVisitor(consent, privacyBlocked) {
  return consent !== "declined" && !privacyBlocked;
}

export function parseVisitorState(raw) {
  if (typeof raw !== "string" || !raw) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const state = { v: 1, visited: parsed.visited === true };
  if (REMEMBERED_TOPICS.includes(parsed.lastTopic)) state.lastTopic = parsed.lastTopic;
  if (SERVICE_DOORS.includes(parsed.serviceDoor)) state.serviceDoor = parsed.serviceDoor;
  return state.visited || state.lastTopic || state.serviceDoor ? state : null;
}

export function nextVisitorState(current, patch) {
  const base = current && typeof current === "object" ? current : { v: 1 };
  const next = { v: 1, visited: true };
  const lastTopic = REMEMBERED_TOPICS.includes(patch?.lastTopic) ? patch.lastTopic : base.lastTopic;
  const serviceDoor = SERVICE_DOORS.includes(patch?.serviceDoor) ? patch.serviceDoor : base.serviceDoor;
  if (REMEMBERED_TOPICS.includes(lastTopic)) next.lastTopic = lastTopic;
  if (SERVICE_DOORS.includes(serviceDoor)) next.serviceDoor = serviceDoor;
  return next;
}

// Marco Dec 29, 2026: returning visitors get the pre-P2 greeting,
// word for word ("Hey, welcome back!"), with no recap of their last
// topic. Returns null for a first visit so the normal welcome
// ("Hey, I'm Gon!") stays untouched.
/** @returns {import("./personalization").ReturningGreeting | null} */
export function returningGreeting(state) {
  if (!state || state.visited !== true) return null;
  return {
    messages: ["Hey, welcome back!", "I'll help you get to know Marco.", "Websites, marketing, and AI tools for people ready to grow. What sounds good?"],
    choices: [
      { label: "Who is Marco?", next: "personal" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  };
}

export function applyPrefillForDoor(door) {
  return SERVICE_DOOR_APPLY_PREFILL[door] ?? null;
}

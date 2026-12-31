// Shared 12-question Application schema and validator (single source of truth).
// Used by app/apply/ApplyFlow.tsx, netlify/functions/applications.mjs, and tests.
// DDD ubiquitous language: Application, Applicant, Review.
// No em dashes anywhere in copy. No private internal details.

export const PLATFORMS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "YouTube",
  "LinkedIn",
  "X",
  "Other",
];

export const RHYTHMS = [
  "Rarely",
  "Weekly",
  "Several times a week",
  "Daily",
  "Not sure",
];

export const WHO_OPTIONS = ["My business", "For a client / partner"];

export const Q3_OPTIONS = [
  "Google / Maps",
  "Referrals",
  "Social media",
  "Email / text list",
  "Walk-ins / visits",
  "Ads",
  "Repeat customers",
  "Other",
  "Not sure",
];

export const Q4_OPTIONS = [
  "Book or call",
  "Buy or order",
  "Ask for a quote",
  "Sign up",
  "Visit in person",
  "Message us",
];

export const Q5_OPTIONS = [
  "No prices / unclear offer",
  "Hard to contact or book",
  "Slow or confusing site",
  "Weak reviews / trust",
  "Broken forms or links",
  "Follow-up too slow",
  "Manual work / handoffs",
  "Security or privacy worry",
  "Accessibility barriers",
  "Other",
];

export const Q7_OPTIONS = [
  "Inquiries",
  "Sales / orders",
  "Website visits",
  "Conversion rate",
  "Reviews",
  "Ad results",
  "Other",
  "None yet",
  "Not sure",
];

/** @type {Array<[string, string[]]>} */
export const Q9_GROUPS = [
  [
    "Look better, work smoother",
    [
      "Clearer website",
      "Easier booking / buying",
      "Smoother customer journey",
      "Faster, safer, easier to use",
      "App, portal, or product idea",
    ],
  ],
  [
    "Get more customers",
    [
      "Google / Maps visibility",
      "Social content that works",
      "Ads advice",
      "Partnerships and referrals",
    ],
  ],
  [
    "Less manual work, clearer numbers",
    [
      "Automation / less manual work",
      "Connect tools and data",
      "Email/text follow-up",
      "Research: what to fix first",
    ],
  ],
];

export const Q9_STANDALONE = ["Other", "Not sure yet"];

export const Q9_OPTIONS = [
  ...Q9_GROUPS.flatMap((g) => g[1]),
  ...Q9_STANDALONE,
];

export const Q11_WHEN = [
  "Right away",
  "Within a month",
  "In 1 to 3 months",
  "Just exploring",
];

export const Q11_DECIDER = [
  "I can decide",
  "Me + a partner",
  "Owner must approve",
  "Team/committee",
  "Partner / referral",
  "Not sure yet",
];

export const Q11_BUDGET = ["Yes", "Maybe", "No"];

export const Q11_ACCESS = [
  "Ready to share",
  "Need to find it",
  "Someone else has it",
  "Not sure",
];

export const PREFERRED_CONTACT_OPTIONS = [
  "Email",
  "Text",
  "Phone call",
  "Other",
];

export const PARTS = [
  "Your business",
  "Where it stalls",
  "What better looks like",
];

export const QUESTIONS = [
  {
    m: 0,
    type: "offer",
    q: "What does your business sell, and who is it for?",
    why: "So we understand your offer and best customer.",
    placeholder: "Example: meal prep for busy Orlando families.",
    label: "Your offer",
    short: "What you sell",
  },
  {
    m: 0,
    type: "links",
    q: "Where can we see your business online today?",
    why: "So we can walk your real journey and see your tools.",
    placeholder: "",
    label: "Your links",
    short: "Your links",
  },
  {
    m: 0,
    type: "channels",
    q: "How do new customers usually find you today?",
    why: "Shows which channels work, and which leak.",
    placeholder: "",
    label: "Channels",
    short: "How customers find you",
    options: Q3_OPTIONS,
  },
  {
    m: 1,
    type: "journey",
    q: "What should customers do next, and what happens instead?",
    why: "Compares your intended path with real behavior.",
    placeholder: "Example: instead, they message us to ask.",
    label: "What happens instead?",
    short: "Want vs. happens",
    options: Q4_OPTIONS,
  },
  {
    m: 1,
    type: "leak",
    q: "Where do customers hesitate or drop off?",
    why: "Before they book, buy, call, or sign up. This names the leak.",
    placeholder: "Example: they ask the price, then go quiet.",
    label: "Anything specific?",
    short: "Where they hesitate",
    options: Q5_OPTIONS,
  },
  {
    m: 1,
    type: "tried",
    q: "What have you tried, and who handles inquiries today?",
    why: "So we never repeat what failed, and we can see the workflow.",
    placeholder: "Example: new site, inquiries unchanged.",
    label: "What you tried",
    short: "What you tried",
  },
  {
    m: 1,
    type: "numbers",
    q: "Which numbers do you track today, if any?",
    why: "Shows whether a fix can be measured.",
    placeholder: "",
    label: "Numbers",
    short: "Numbers you track",
    options: Q7_OPTIONS,
  },
  {
    m: 1,
    type: "protect",
    q: "What is already working well that we must not break?",
    why: "Protects revenue, brand, and team capacity while we fix friction.",
    placeholder: "Example: referrals and Google reviews.",
    label: "Working well",
    short: "Working well",
  },
  {
    m: 2,
    type: "multi",
    q: "What kind of help are you looking for?",
    why: "Pick anything that sounds like you. Not sure is a real answer.",
    placeholder: "",
    label: "Help wanted",
    short: "Help you want",
    groups: Q9_GROUPS,
    standalone: Q9_STANDALONE,
  },
  {
    m: 2,
    type: "text",
    q: "If we work together, what result in the next 90 days would make it worth it?",
    why: "Defines success before scope or price.",
    placeholder: "Example: ten more quote requests a month.",
    label: "Worth it if...",
    short: "Worth it if...",
  },
  {
    m: 2,
    type: "timing",
    q: "When could you start?",
    why: "Deadline, access, and who can say yes.",
    placeholder: "",
    label: "Timing",
    short: "Timing and Discovery",
  },
  {
    m: 2,
    type: "text",
    optional: true,
    q: "Is there anything else we should know about your business, your customers, or your concerns?",
    why: "Context, security, or compliance concerns often change the recommendation.",
    placeholder: "Optional. Partner, referral, or a concern? Say so here.",
    label: "Anything else",
    short: "Anything else",
  },
];

export const LIMITS = {
  name: 80,
  business: 120,
  email: 254,
  phone: 20,
  notes: 500,
  address: 200,
  link: 200,
  other: 240,
  shortText: 120,
  minFillMs: 8000,
  maxPayloadBytes: 32768,
};

export function stripControlChars(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

function clampString(value, max) {
  return stripControlChars(value).slice(0, max);
}

export function looksLikeLink(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^[^\s]+\.[^\s]{2,}/.test(trimmed.replace(/^https?:\/\//i, ""));
}

export function isValidEmail(raw) {
  if (typeof raw !== "string") return false;
  const email = raw.trim();
  if (!email || email.length > LIMITS.email) return false;
  if (/\s/.test(email)) return false;
  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (tld.length < 2 || !/^[a-z0-9-]+$/i.test(tld)) return false;
  return labels.every((l) => l.length > 0 && /^[a-z0-9-]+$/i.test(l) && !l.startsWith("-") && !l.endsWith("-"));
}

// Disposable / throwaway and reserved domains never reach Marco (Dec 31).
export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com","guerrillamail.com","guerrillamail.net","10minutemail.com",
  "tempmail.com","temp-mail.org","throwawaymail.com","yopmail.com","getnada.com",
  "maildrop.cc","dispostable.com","fakeinbox.com","sharklasers.com","grr.la",
  "mailnesia.com","mintemail.com","mohmal.com","emailondeck.com","tempinbox.com",
  "burnermail.io","inboxbear.com","luxusmail.org","tempmailo.com","tmpmail.org",
  "example.com","example.net","example.org","test.com","invalid.com","domain.com",
  "email.com","asdf.com","qwerty.com","none.com","noemail.com","fake.com",
]);
export function emailDomain(raw){ if(!isValidEmail(raw)) return ""; return raw.trim().toLowerCase().split("@")[1]; }
export function isLegitimateEmail(raw){
  if(!isValidEmail(raw)) return false;
  const d=emailDomain(raw);
  if(DISPOSABLE_EMAIL_DOMAINS.has(d)) return false;
  if(/\.(test|invalid|localhost|example)$/.test(d)) return false;
  const local=raw.trim().toLowerCase().split("@")[0];
  if(/^(test|asdf|qwerty|fake|spam|noreply|no-reply)$/.test(local) && d!=="gmail.com") return false;
  return true;
}

const FAKE_SEQUENCES = new Set([
  "0123456789",
  "1234567890",
  "9876543210",
  "0987654321",
  "1234512345",
  "01234567890",
]);

export function extractPhoneDigits(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/\D/g, "");
}

export function isValidPhone(raw) {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > LIMITS.phone) return false;
  if (!/^[0-9+\-().\s]+$/.test(trimmed)) return false;
  const digits = extractPhoneDigits(trimmed);
  if (digits.length < 10 || digits.length > 15) return false;
  // Reject all-identical digits (e.g. 0000000000, 1111111111, 5555555555)
  if (/^(\d)\1+$/.test(digits)) return false;
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (/^(\d)\1+$/.test(last10)) return false;
  // Reject trivial ascending/descending sequences
  if (FAKE_SEQUENCES.has(digits) || FAKE_SEQUENCES.has(last10)) return false;
  // Reject fictional US 555-0100..555-0199 range
  if (last10.length === 10 && last10.slice(3, 6) === "555") {
    const line = Number(last10.slice(6));
    if (line >= 100 && line <= 199) return false;
  }
  return true;
}

function cleanStringList(raw, allowedSet) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    if (typeof item !== "string") return null;
    const cleaned = item.trim();
    if (!allowedSet.has(cleaned)) return null;
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
    }
  }
  return out;
}

function fail(code, field, message, status = 400) {
  return { ok: false, code, field, message, status };
}

function asObj(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}

export function validateApplicationPayload(body, opts = {}) {
  const nowMs = Number.isFinite(opts.nowMs) ? opts.nowMs : Date.now();
  const minFillMs = Number.isFinite(opts.minFillMs) ? opts.minFillMs : LIMITS.minFillMs;

  const root = asObj(body);
  if (!root) return fail("invalid_json", "body", "Application must be a JSON object.");

  // Honeypot must be empty
  const hp = root.hp ?? root.website_hp ?? "";
  if (typeof hp !== "string" || hp.trim() !== "") {
    return fail("invalid_submission", "hp", "Submission rejected.");
  }

  // Min fill time check (server enforces >= 8s by default)
  const startedAt = Number(root.startedAt);
  if (!Number.isFinite(startedAt) || startedAt <= 0 || startedAt > nowMs + 5000) {
    return fail("too_fast", "startedAt", "Please take a moment and submit again.");
  }
  if (nowMs - startedAt < minFillMs) {
    return fail("too_fast", "startedAt", "Please take a moment and submit again.");
  }

  // Contact validation
  const contactRaw = asObj(root.contact);
  if (!contactRaw) return fail("invalid_contact", "contact", "Contact details are required.");

  const name = stripControlChars(contactRaw.name);
  if (!name || name.length > LIMITS.name) {
    return fail("invalid_name", "contact.name", "Please enter your name (80 characters max).");
  }

  const business = stripControlChars(contactRaw.business ?? "");
  if (business.length > LIMITS.business) {
    return fail("invalid_business", "contact.business", "Business name is too long.");
  }

  const email = stripControlChars(contactRaw.email);
  if (!isLegitimateEmail(email)) {
    return fail("invalid_email", "contact.email", "Please enter a valid email address.");
  }

  const phone = stripControlChars(contactRaw.phone);
  if (!isValidPhone(phone)) {
    return fail("invalid_phone", "contact.phone", "Please enter a valid phone number.");
  }

  const preferred = stripControlChars(contactRaw.preferred);
  if (!PREFERRED_CONTACT_OPTIONS.includes(preferred)) {
    return fail("invalid_preferred", "contact.preferred", "Choose a valid contact method.");
  }

  const preferredOther = stripControlChars(contactRaw.preferredOther ?? "");
  if (preferredOther.length > LIMITS.shortText) {
    return fail("invalid_preferred_other", "contact.preferredOther", "Contact note is too long.");
  }

  if (contactRaw.consent !== true) {
    return fail("consent_required", "contact.consent", "Please confirm consent before submitting.");
  }

  // Answers validation (whitelist matching the 12 approved questions)
  const answersRaw = asObj(root.answers);
  if (!answersRaw) return fail("invalid_answers", "answers", "All 12 application answers are required.");

  // Q1: offer
  const q1Raw = asObj(answersRaw.q1);
  if (!q1Raw) return fail("invalid_q1", "answers.q1", "Question 1 is incomplete.");
  const q1Who = stripControlChars(q1Raw.who ?? "My business");
  if (!WHO_OPTIONS.includes(q1Who)) return fail("invalid_q1", "answers.q1.who", "Invalid choice for Question 1.");
  const q1Text = stripControlChars(q1Raw.text);
  if (q1Text.length < 3 || q1Text.length > LIMITS.notes) {
    return fail("invalid_q1", "answers.q1.text", "Question 1 needs 3 to 500 characters.");
  }
  const q1Area = stripControlChars(q1Raw.area ?? "");
  if (q1Area.length > LIMITS.address) {
    return fail("invalid_q1", "answers.q1.area", "Service area must be 200 characters or less.");
  }

  // Q2: links
  const q2Raw = asObj(answersRaw.q2);
  if (!q2Raw) return fail("invalid_q2", "answers.q2", "Question 2 is incomplete.");
  const q2None = q2Raw.none === true;
  const q2Website = q2None ? "" : stripControlChars(q2Raw.website ?? "");
  const q2Google = q2None ? "" : stripControlChars(q2Raw.google ?? "");
  const q2Social = q2None ? "" : stripControlChars(q2Raw.social ?? "");
  const q2Other = q2None ? "" : stripControlChars(q2Raw.other ?? "");
  const q2Tools = stripControlChars(q2Raw.tools ?? "");
  for (const [k, v] of [
    ["website", q2Website],
    ["google", q2Google],
    ["social", q2Social],
    ["other", q2Other],
    ["tools", q2Tools],
  ]) {
    if (v.length > LIMITS.link) return fail("invalid_q2", `answers.q2.${k}`, `Question 2 ${k} is too long.`);
  }
  if (!q2None) {
    const links = [q2Website, q2Google, q2Other].filter(Boolean);
    if (!links.length && !q2Social) {
      return fail("invalid_q2", "answers.q2", "Add a link, or select I do not have any links yet.");
    }
    for (const l of links) {
      if (!looksLikeLink(l)) return fail("invalid_q2", "answers.q2", "One link looks incomplete.");
    }
    if (q2Social && !looksLikeLink(q2Social) && !/^@[\w.]+$/.test(q2Social)) {
      return fail("invalid_q2", "answers.q2.social", "Social can be a link or @handle.");
    }
  }

  // Q3: channels
  const q3Raw = asObj(answersRaw.q3);
  if (!q3Raw) return fail("invalid_q3", "answers.q3", "Question 3 is incomplete.");
  const q3Picked = cleanStringList(q3Raw.picked, new Set(Q3_OPTIONS));
  if (!q3Picked || !q3Picked.length) {
    return fail("invalid_q3", "answers.q3.picked", "Choose at least one option for Question 3.");
  }
  const q3Other = stripControlChars(q3Raw.other ?? "");
  if (q3Other.length > LIMITS.other) return fail("invalid_q3", "answers.q3.other", "Question 3 note is too long.");

  // Q4: journey
  const q4Raw = asObj(answersRaw.q4);
  if (!q4Raw) return fail("invalid_q4", "answers.q4", "Question 4 is incomplete.");
  const q4Picked = cleanStringList(q4Raw.picked ?? [], new Set(Q4_OPTIONS));
  if (!q4Picked) return fail("invalid_q4", "answers.q4.picked", "Invalid choice for Question 4.");
  const q4Text = stripControlChars(q4Raw.text ?? "");
  if (q4Text.length > LIMITS.notes) return fail("invalid_q4", "answers.q4.text", "Question 4 must be 500 characters or less.");
  if (!q4Picked.length && q4Text.length < 3) {
    return fail("invalid_q4", "answers.q4", "Pick one option or add a short sentence for Question 4.");
  }

  // Q5: leak
  const q5Raw = asObj(answersRaw.q5);
  if (!q5Raw) return fail("invalid_q5", "answers.q5", "Question 5 is incomplete.");
  const q5Picked = cleanStringList(q5Raw.picked ?? [], new Set(Q5_OPTIONS));
  if (!q5Picked) return fail("invalid_q5", "answers.q5.picked", "Invalid choice for Question 5.");
  const q5Other = stripControlChars(q5Raw.other ?? "");
  if (q5Other.length > LIMITS.other) return fail("invalid_q5", "answers.q5.other", "Question 5 other text is too long.");
  const q5Text = stripControlChars(q5Raw.text ?? "");
  if (q5Text.length > LIMITS.notes) return fail("invalid_q5", "answers.q5.text", "Question 5 must be 500 characters or less.");
  if (!q5Picked.length && q5Text.length < 3) {
    return fail("invalid_q5", "answers.q5", "Pick one option or add a short sentence for Question 5.");
  }

  // Q6: tried
  const q6Raw = asObj(answersRaw.q6);
  if (!q6Raw) return fail("invalid_q6", "answers.q6", "Question 6 is incomplete.");
  const q6Text = stripControlChars(q6Raw.text);
  if (q6Text.length < 3 || q6Text.length > LIMITS.notes) {
    return fail("invalid_q6", "answers.q6.text", "Question 6 needs 3 to 500 characters.");
  }
  const q6Handler = stripControlChars(q6Raw.handler ?? "");
  const q6Reply = stripControlChars(q6Raw.reply ?? "");
  if (q6Handler.length > LIMITS.shortText || q6Reply.length > LIMITS.shortText) {
    return fail("invalid_q6", "answers.q6", "Question 6 detail is too long.");
  }

  // Q7: numbers
  const q7Raw = asObj(answersRaw.q7);
  if (!q7Raw) return fail("invalid_q7", "answers.q7", "Question 7 is incomplete.");
  const q7Tracked = cleanStringList(q7Raw.tracked, new Set(Q7_OPTIONS));
  if (!q7Tracked || !q7Tracked.length) {
    return fail("invalid_q7", "answers.q7.tracked", "Choose at least one option for Question 7.");
  }
  const q7Other = stripControlChars(q7Raw.other ?? "");
  const q7Inquiries = stripControlChars(q7Raw.inquiries ?? "");
  const q7Value = stripControlChars(q7Raw.value ?? "");
  if (q7Other.length > LIMITS.other || q7Inquiries.length > 40 || q7Value.length > 40) {
    return fail("invalid_q7", "answers.q7", "Question 7 detail is too long.");
  }

  // Q8: protect
  const q8Raw = asObj(answersRaw.q8);
  if (!q8Raw) return fail("invalid_q8", "answers.q8", "Question 8 is incomplete.");
  const q8Text = stripControlChars(q8Raw.text);
  if (q8Text.length < 3 || q8Text.length > LIMITS.notes) {
    return fail("invalid_q8", "answers.q8.text", "Question 8 needs 3 to 500 characters.");
  }
  const q8Constraints = stripControlChars(q8Raw.constraints ?? "");
  if (q8Constraints.length > LIMITS.other) {
    return fail("invalid_q8", "answers.q8.constraints", "Question 8 limits text is too long.");
  }

  // Q9: help
  const q9Raw = asObj(answersRaw.q9);
  if (!q9Raw) return fail("invalid_q9", "answers.q9", "Question 9 is incomplete.");
  const q9Picked = cleanStringList(q9Raw.picked, new Set(Q9_OPTIONS));
  if (!q9Picked || !q9Picked.length) {
    return fail("invalid_q9", "answers.q9.picked", "Choose at least one option for Question 9.");
  }
  const q9Other = stripControlChars(q9Raw.other ?? "");
  if (q9Other.length > LIMITS.other) {
    return fail("invalid_q9", "answers.q9.other", "Question 9 other text is too long.");
  }

  // Q10: 90-day result
  const q10Text = stripControlChars(answersRaw.q10);
  if (q10Text.length < 3 || q10Text.length > LIMITS.notes) {
    return fail("invalid_q10", "answers.q10", "Question 10 needs 3 to 500 characters.");
  }

  // Q11: timing
  const q11Raw = asObj(answersRaw.q11);
  if (!q11Raw) return fail("invalid_q11", "answers.q11", "Question 11 is incomplete.");
  const q11When = stripControlChars(q11Raw.when);
  const q11Decider = stripControlChars(q11Raw.decider);
  const q11Budget = stripControlChars(q11Raw.budget);
  const q11Deadline = stripControlChars(q11Raw.deadline ?? "");
  const q11Access = stripControlChars(q11Raw.access ?? "");
  if (!Q11_WHEN.includes(q11When)) return fail("invalid_q11", "answers.q11.when", "Invalid start timing.");
  if (!Q11_DECIDER.includes(q11Decider)) return fail("invalid_q11", "answers.q11.decider", "Invalid decision-maker option.");
  if (!Q11_BUDGET.includes(q11Budget)) return fail("invalid_q11", "answers.q11.budget", "Invalid budget range option.");
  if (q11Deadline.length > LIMITS.address) return fail("invalid_q11", "answers.q11.deadline", "Deadline is too long.");
  if (q11Access && !Q11_ACCESS.includes(q11Access)) return fail("invalid_q11", "answers.q11.access", "Invalid access option.");

  // Q12: optional notes
  const q12Text = stripControlChars(answersRaw.q12 ?? "");
  if (q12Text.length > LIMITS.notes) {
    return fail("invalid_q12", "answers.q12", "Notes must be 500 characters or less.");
  }

  // Social (shared across Q2/Q3/Q9)
  const socialRaw = asObj(root.social) ?? {};
  const socialPlatforms = cleanStringList(socialRaw.platforms ?? [], new Set(PLATFORMS));
  if (!socialPlatforms) return fail("invalid_social", "social.platforms", "Invalid social platform.");
  const socialPlatformOther = stripControlChars(socialRaw.platformOther ?? "");
  const socialHandle = stripControlChars(socialRaw.handle ?? "");
  const socialLink = stripControlChars(socialRaw.link ?? "");
  const socialRhythm = stripControlChars(socialRaw.rhythm ?? "");
  if (socialPlatformOther.length > LIMITS.shortText || socialHandle.length > LIMITS.link || socialLink.length > LIMITS.link) {
    return fail("invalid_social", "social", "Social details are too long.");
  }
  if (socialRhythm && !RHYTHMS.includes(socialRhythm)) {
    return fail("invalid_social", "social.rhythm", "Invalid posting rhythm.");
  }

  return {
    ok: true,
    value: {
      contact: {
        name,
        business,
        email,
        phone,
        preferred,
        preferredOther,
        consent: true,
      },
      answers: {
        q1: { who: q1Who, text: q1Text, area: q1Area },
        q2: { none: q2None, website: q2Website, google: q2Google, social: q2Social, other: q2Other, tools: q2Tools },
        q3: { picked: q3Picked, other: q3Other },
        q4: { picked: q4Picked, text: q4Text },
        q5: { picked: q5Picked, other: q5Other, text: q5Text },
        q6: { text: q6Text, handler: q6Handler, reply: q6Reply },
        q7: { tracked: q7Tracked, other: q7Other, inquiries: q7Inquiries, value: q7Value },
        q8: { text: q8Text, constraints: q8Constraints },
        q9: { picked: q9Picked, other: q9Other },
        q10: q10Text,
        q11: { when: q11When, decider: q11Decider, budget: q11Budget, deadline: q11Deadline, access: q11Access },
        q12: q12Text,
      },
      social: {
        platforms: socialPlatforms,
        platformOther: socialPlatformOther,
        handle: socialHandle,
        link: socialLink,
        rhythm: socialRhythm,
      },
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

function socialLine(social) {
  const parts = [];
  if (social.platforms?.length) {
    parts.push(
      social.platforms
        .map((p) => (p === "Other" && social.platformOther ? `Other: ${social.platformOther}` : p))
        .join(", "),
    );
  }
  if (social.handle) parts.push(social.handle);
  else if (social.link) parts.push(social.link);
  if (social.rhythm) parts.push(social.rhythm);
  return parts.length ? parts.join(" · ") : "None shared";
}

function answerRows(data) {
  const { answers: a, social } = data;
  const fmtList = (list, other) =>
    (list || []).map((p) => (p === "Other" && other ? `Other: ${other}` : p)).join(", ");

  return [
    ["1. What you sell", `${a.q1.who}\n${a.q1.text}${a.q1.area ? `\nCustomers: ${a.q1.area}` : ""}`],
    [
      "2. Your links",
      a.q2.none
        ? `No links yet${a.q2.tools ? `\nTools: ${a.q2.tools}` : ""}`
        : [
            a.q2.website ? `Website: ${a.q2.website}` : "",
            a.q2.google ? `Google: ${a.q2.google}` : "",
            a.q2.social ? `Social: ${a.q2.social}` : "",
            a.q2.other ? `Other: ${a.q2.other}` : "",
            a.q2.tools ? `Tools: ${a.q2.tools}` : "",
          ]
            .filter(Boolean)
            .join("\n") || "None",
    ],
    ["Social profile", socialLine(social)],
    ["3. How customers find you", fmtList(a.q3.picked, a.q3.other)],
    ["4. Want vs. happens", [a.q4.picked.join(", "), a.q4.text].filter(Boolean).join("\n")],
    ["5. Where they hesitate", [fmtList(a.q5.picked, a.q5.other), a.q5.text].filter(Boolean).join("\n")],
    [
      "6. What you tried",
      [
        a.q6.text,
        a.q6.handler ? `Handles inquiries: ${a.q6.handler}` : "",
        a.q6.reply ? `Typical reply: ${a.q6.reply}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ],
    [
      "7. Numbers you track",
      [
        fmtList(a.q7.tracked, a.q7.other),
        a.q7.inquiries ? `Inquiries/month: ${a.q7.inquiries}` : "",
        a.q7.value ? `Average sale: ${a.q7.value}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ],
    [
      "8. Working well",
      `${a.q8.text}${a.q8.constraints ? `\nLimits: ${a.q8.constraints}` : ""}`,
    ],
    ["9. Help you want", fmtList(a.q9.picked, a.q9.other)],
    ["10. Worth it if (90 days)", a.q10],
    [
      "11. Timing and Discovery",
      [
        `Start: ${a.q11.when}`,
        `Who can say yes: ${a.q11.decider}`,
        `Discovery in range: ${a.q11.budget}`,
        a.q11.deadline ? `Deadline: ${a.q11.deadline}` : "",
        a.q11.access ? `Access: ${a.q11.access}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ],
    ["12. Anything else", a.q12 || "Nothing added"],
  ];
}

export function formatApplicationEmailText(data, applicationId, submittedAt) {
  const c = data.contact;
  const preferred =
    c.preferred === "Other" && c.preferredOther ? `Other (${c.preferredOther})` : c.preferred;
  const header = [
    `New Serrano Signal Application`,
    `ID: ${applicationId}`,
    `Submitted: ${submittedAt}`,
    ``,
    `Applicant: ${c.name}`,
    c.business ? `Business: ${c.business}` : null,
    `Email: ${c.email}`,
    `Phone: ${c.phone}`,
    `Preferred contact: ${preferred}`,
    `Consent: Yes (review application and reply)`,
    ``,
  ].filter((line) => line !== null);

  const body = answerRows(data).flatMap(([label, val]) => [`${label}:`, val, ``]);
  return [...header, ...body].join("\n").trim();
}

export function formatApplicationEmailHtml(data, applicationId, submittedAt) {
  const c = data.contact;
  const preferred =
    c.preferred === "Other" && c.preferredOther ? `Other (${c.preferredOther})` : c.preferred;
  const rows = answerRows(data)
    .map(
      ([label, val]) =>
        `<tr><th style="text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-top:1px solid #e2ded4;color:#55534e;font-size:13px;width:190px">${escapeHtml(label)}</th><td style="vertical-align:top;padding:10px 0;border-top:1px solid #e2ded4;color:#141416;font-size:14px;white-space:pre-wrap">${escapeHtml(val)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;background:#f7f6f3;color:#141416;margin:0;padding:24px">
<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2ded4;border-radius:12px;padding:24px">
<h1 style="font-size:20px;margin:0 0 6px">New Application</h1>
<p style="color:#55534e;font-size:13px;margin:0 0 18px">ID: ${escapeHtml(applicationId)} · ${escapeHtml(submittedAt)}</p>
<table style="width:100%;border-collapse:collapse;margin-bottom:18px">
<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#55534e;font-size:13px;width:190px">Applicant</th><td style="padding:6px 0;font-size:14px"><strong>${escapeHtml(c.name)}</strong></td></tr>
${c.business ? `<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#55534e;font-size:13px">Business</th><td style="padding:6px 0;font-size:14px">${escapeHtml(c.business)}</td></tr>` : ""}
<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#55534e;font-size:13px">Email</th><td style="padding:6px 0;font-size:14px"><a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a></td></tr>
<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#55534e;font-size:13px">Phone</th><td style="padding:6px 0;font-size:14px">${escapeHtml(c.phone)}</td></tr>
<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#55534e;font-size:13px">Preferred</th><td style="padding:6px 0;font-size:14px">${escapeHtml(preferred)}</td></tr>
</table>
<table style="width:100%;border-collapse:collapse">${rows}</table>
</div></body></html>`;
}

export function buildMailtoFallback(draft) {
  const c = draft?.contact || {};
  const subject = clampString(
    `Application: ${c.business || c.name || "Serrano Signal"}`,
    120,
  );
  const lines = [
    `Applicant: ${c.name || ""}`,
    c.business ? `Business: ${c.business}` : "",
    c.email ? `Email: ${c.email}` : "",
    c.phone ? `Phone: ${c.phone}` : "",
    c.preferred ? `Preferred contact: ${c.preferred}${c.preferred === "Other" && c.preferredOther ? ` (${c.preferredOther})` : ""}` : "",
    "",
  ].filter((l) => l !== "");
  const summaryLines = Array.isArray(draft?.summaryLines) ? draft.summaryLines : [];
  let body = [...lines, ...summaryLines].join("\n");
  if (body.length > 1600) body = `${body.slice(0, 1580).trimEnd()}\n...`;
  return `mailto:hello@serranosignal.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

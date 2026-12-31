"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  buildMailtoFallback,
  isLegitimateEmail,
  isValidPhone,
  LIMITS,
  looksLikeLink,
  PARTS,
  PLATFORMS,
  PREFERRED_CONTACT_OPTIONS,
  Q11_ACCESS,
  Q11_BUDGET,
  Q11_DECIDER,
  Q11_WHEN,
  Q9_GROUPS,
  QUESTIONS,
  RHYTHMS,
  WHO_OPTIONS,
} from "@/lib/applicationSchema.mjs";
import {
  applyPrefillForDoor,
  canPersistVisitor,
  parseVisitorState,
  SERVICE_DOOR_LABELS,
  VISITOR_STORAGE_KEY,
} from "@/lib/personalization.mjs";
import type { ServiceDoor, VisitorState } from "@/lib/personalization";
import {
  privacyBlocked,
  readAnalyticsConsent,
  track,
  trackApplyComplete,
  trackApplyStart,
  trackApplyStep,
} from "@/lib/tracking";

interface ApplicationContact {
  name: string;
  business: string;
  email: string;
  phone: string;
  preferred: string;
  preferredOther: string;
  consent: boolean;
}

interface ApplicationSocial {
  platforms: string[];
  platformOther: string;
  handle: string;
  link: string;
  rhythm: string;
}

interface ApplicationAnswers {
  q1: { who: string; text: string; area: string };
  q2: { none: boolean; website: string; google: string; social: string; other: string; tools: string };
  q3: { picked: string[]; other: string };
  q4: { picked: string[]; text: string };
  q5: { picked: string[]; other: string; text: string };
  q6: { text: string; handler: string; reply: string };
  q7: { tracked: string[]; other: string; inquiries: string; value: string };
  q8: { text: string; constraints: string };
  q9: { picked: string[]; other: string };
  q10: string;
  q11: { when: string; decider: string; budget: string; deadline: string; access: string };
  q12: string;
}

type Screen = "start" | "question" | "contact" | "review" | "done";

const STARTERS: Record<number, string[]> = {
  0: ["We help ", "Our best customers are "],
  3: ["We want them to ", "Instead, they usually "],
  4: ["They stall when ", "They ask about "],
  5: ["We tried ", "It did not change "],
  7: ["Do not break ", "Customers love "],
  9: ["Worth it if ", "In 90 days, "],
  11: ["One thing to know: "],
};

const EXCLUSIVE_CHOICES = new Set(["Not sure", "None yet"]);

function blankAnswers(): ApplicationAnswers {
  return {
    q1: { who: "My business", text: "", area: "" },
    q2: { none: false, website: "", google: "", social: "", other: "", tools: "" },
    q3: { picked: [], other: "" },
    q4: { picked: [], text: "" },
    q5: { picked: [], other: "", text: "" },
    q6: { text: "", handler: "", reply: "" },
    q7: { tracked: [], other: "", inquiries: "", value: "" },
    q8: { text: "", constraints: "" },
    q9: { picked: [], other: "" },
    q10: "",
    q11: { when: "", decider: "", budget: "", deadline: "", access: "" },
    q12: "",
  };
}

function blankSocial(): ApplicationSocial {
  return { platforms: [], platformOther: "", handle: "", link: "", rhythm: "" };
}

function blankContact(): ApplicationContact {
  return { name: "", business: "", email: "", phone: "", preferred: "Email", preferredOther: "", consent: false };
}

function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d="M5 12.5 L10 17.5 L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlatformIcon({ name }: { name: string }) {
  switch (name) {
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#e1306c" strokeWidth="2" aria-hidden="true" focusable="false">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="#e1306c" stroke="none" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" fill="#1877f2" aria-hidden="true" focusable="false">
          <path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2H7v3.5h2.5v6H13v-6h2.6l.4-3.5h-3V9c0-.6.4-1 1-1z" />
        </svg>
      );
    case "TikTok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M16.6 3c.4 2 1.8 3.4 3.9 3.6v3c-1.5 0-2.9-.5-3.9-1.3v6.2a5.9 5.9 0 1 1-5.9-5.9c.3 0 .7 0 1 .1v3.1a2.8 2.8 0 1 0 1.9 2.7V3h3z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="#ff0000" />
          <path d="M10.2 9.3v5.4L15 12z" fill="#fff" />
        </svg>
      );
    case "LinkedIn":
      return (
        <svg viewBox="0 0 24 24" fill="#0a66c2" aria-hidden="true" focusable="false">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path
            d="M7.2 10.2H4.9V19h2.3zM6 8.9a1.35 1.35 0 1 0 0-2.7 1.35 1.35 0 0 0 0 2.7zM19 13.6c0-2.3-1.2-3.6-3-3.6-1.2 0-1.9.6-2.3 1.2v-1h-2.3V19h2.3v-4.6c0-1 .5-1.6 1.4-1.6.8 0 1.3.5 1.3 1.6V19H19z"
            fill="#fff"
          />
        </svg>
      );
    case "X":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M4 3h3.6l4.1 5.6L16.6 3H20l-6.6 8.1L20.5 21h-3.6l-4.5-6.1L7 21H3.6l7-8.6z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" />
        </svg>
      );
  }
}

function shortText(s: string, max: number) {
  const clean = s.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}...` : clean;
}

function hasSocialData(social: ApplicationSocial) {
  return Boolean(social.platforms.length || social.handle || social.link || social.rhythm);
}

function socialSummaryText(social: ApplicationSocial) {
  const parts: string[] = [];
  if (social.platforms.length) {
    parts.push(
      social.platforms
        .map((p) => (p === "Other" && social.platformOther ? `Other: ${social.platformOther}` : p))
        .join(", "),
    );
  }
  if (social.handle) parts.push(social.handle);
  else if (social.link) parts.push(social.link);
  if (social.rhythm) parts.push(social.rhythm);
  return parts.join(" · ");
}

function toggleList(list: string[], value: string, exclusive = false) {
  const exists = list.includes(value);
  if (exists) return list.filter((item) => item !== value);
  if (exclusive && EXCLUSIVE_CHOICES.has(value)) return [value];
  const base = exclusive ? list.filter((item) => !EXCLUSIVE_CHOICES.has(item)) : list;
  return [...base, value];
}

function validateStep(i: number, a: ApplicationAnswers): string {
  switch (i) {
    case 0: {
      const t = a.q1.text.trim();
      if (!t) return "A sentence or two is enough.";
      if (t.length < 3) return "Please add a little more detail.";
      return "";
    }
    case 1: {
      if (a.q2.none) return "";
      const links = [a.q2.website.trim(), a.q2.google.trim(), a.q2.other.trim()].filter(Boolean);
      const s = a.q2.social.trim();
      if (!links.length && !s) return 'Add a link, or check "I don\'t have any links yet."';
      for (const link of links) {
        if (!looksLikeLink(link)) return "One link looks incomplete. Check or remove it.";
      }
      if (s && !looksLikeLink(s) && !/^@[\w.]+$/.test(s)) {
        return "Social can be a link or an @handle. Check or remove it.";
      }
      return "";
    }
    case 2:
      return a.q3.picked.length ? "" : "Choose at least one. Not sure is fine.";
    case 3:
      return a.q4.picked.length || a.q4.text.trim().length >= 3
        ? ""
        : "Pick one, or add a sentence. Either is enough.";
    case 4:
      return a.q5.picked.length || a.q5.text.trim().length >= 3
        ? ""
        : "Pick one, or add a sentence. Either is enough.";
    case 5: {
      const t = a.q6.text.trim();
      if (!t) return "A sentence or two is enough.";
      if (t.length < 3) return "Please add a little more detail.";
      return "";
    }
    case 6:
      return a.q7.tracked.length ? "" : "Choose at least one. None yet is fine.";
    case 7: {
      const t = a.q8.text.trim();
      if (!t) return "A sentence or two is enough.";
      if (t.length < 3) return "Please add a little more detail.";
      return "";
    }
    case 8:
      return a.q9.picked.length ? "" : "Choose at least one. Not sure is fine.";
    case 9: {
      const t = a.q10.trim();
      if (!t) return "A sentence or two is enough.";
      if (t.length < 3) return "Please add a little more detail.";
      return "";
    }
    case 10:
      if (!a.q11.when) return "Choose when you'd like to start.";
      if (!a.q11.decider) return "Tell us who can say yes to Discovery.";
      if (!a.q11.budget) return "Tell us if Discovery is in range.";
      return "";
    case 11:
      return "";
    default:
      return "";
  }
}

function validateContactFields(c: ApplicationContact): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!c.name.trim()) errs.cName = "Please add your name.";
  if (!c.email.trim() || !isLegitimateEmail(c.email)) errs.cEmail = "Please enter a real email address Marco can reply to.";
  if (!c.phone.trim() || !isValidPhone(c.phone)) errs.cPhone = "Please enter a valid phone number (10 to 15 digits).";
  if (!c.consent) errs.consentBox = "Please select the consent line.";
  return errs;
}

function validateContact(c: ApplicationContact): [string, string] | null {
  if (!c.name.trim()) return ["Please add your name.", "cName"];
  if (!c.email.trim() || !isLegitimateEmail(c.email)) return ["Please enter a real email address Marco can reply to.", "cEmail"];
  if (!c.phone.trim() || !isValidPhone(c.phone)) {
    return ["Please enter a valid phone number (10 to 15 digits).", "cPhone"];
  }
  if (!c.consent) return ["Please select the consent line.", "consentBox"];
  return null;
}

function answerSummary(i: number, a: ApplicationAnswers): string {
  const fmt = (list: string[], other: string) =>
    list.map((p) => (p === "Other" && other ? `Other: ${other}` : p)).join(", ");
  switch (i) {
    case 0:
      if (!a.q1.text.trim()) return "Not answered yet";
      return `${a.q1.who !== "My business" ? `${a.q1.who}\n` : ""}${a.q1.text.trim()}${
        a.q1.area.trim() ? `\nCustomers: ${a.q1.area.trim()}` : ""
      }`;
    case 1: {
      if (a.q2.none) return a.q2.tools.trim() ? `No links yet\nTools: ${a.q2.tools.trim()}` : "No links yet";
      const parts: string[] = [];
      if (a.q2.website.trim()) parts.push(`Website: ${a.q2.website.trim()}`);
      if (a.q2.google.trim()) parts.push(`Google: ${a.q2.google.trim()}`);
      if (a.q2.other.trim()) parts.push(`Other link: ${a.q2.other.trim()}`);
      if (a.q2.tools.trim()) parts.push(`Tools: ${a.q2.tools.trim()}`);
      if (!parts.length && a.q2.social.trim()) return "Social profile shared below";
      return parts.length ? parts.join("\n") : "Not answered yet";
    }
    case 2:
      return a.q3.picked.length ? fmt(a.q3.picked, a.q3.other.trim()) : "Not answered yet";
    case 3: {
      const jp = a.q4.picked.join(", ");
      const tx = a.q4.text.trim();
      return jp || tx ? [jp, tx].filter(Boolean).join("\n") : "Not answered yet";
    }
    case 4: {
      const lp = fmt(a.q5.picked, a.q5.other.trim());
      const tx = a.q5.text.trim();
      return lp || tx ? [lp, tx].filter(Boolean).join("\n") : "Not answered yet";
    }
    case 5: {
      if (!a.q6.text.trim()) return "Not answered yet";
      const parts = [a.q6.text.trim()];
      if (a.q6.handler.trim()) parts.push(`Handles inquiries: ${a.q6.handler.trim()}`);
      if (a.q6.reply.trim()) parts.push(`Typical reply: ${a.q6.reply.trim()}`);
      return parts.join("\n");
    }
    case 6: {
      if (!a.q7.tracked.length) return "Not answered yet";
      let n = fmt(a.q7.tracked, a.q7.other.trim());
      if (a.q7.inquiries.trim()) n += `\nInquiries a month: ${a.q7.inquiries.trim()}`;
      if (a.q7.value.trim()) n += `\nAverage sale: ${a.q7.value.trim()}`;
      return n;
    }
    case 7:
      if (!a.q8.text.trim()) return "Not answered yet";
      return a.q8.constraints.trim()
        ? `${a.q8.text.trim()}\nLimits: ${a.q8.constraints.trim()}`
        : a.q8.text.trim();
    case 8:
      return a.q9.picked.length ? fmt(a.q9.picked, a.q9.other.trim()) : "Not answered yet";
    case 9:
      return a.q10.trim() || "Not answered yet";
    case 10: {
      if (!a.q11.when && !a.q11.decider && !a.q11.budget) return "Not answered yet";
      const lines = [
        `Start: ${a.q11.when || "Not answered yet"}`,
        `Who can say yes: ${a.q11.decider || "Not answered yet"}`,
        `Discovery in range: ${a.q11.budget || "Not answered yet"}`,
      ];
      if (a.q11.deadline.trim()) lines.push(`Deadline/event: ${a.q11.deadline.trim()}`);
      if (a.q11.access) lines.push(`Access/assets: ${a.q11.access}`);
      return lines.join("\n");
    }
    case 11:
      return a.q12.trim() || "Nothing added (optional)";
    default:
      return "";
  }
}

function ProgressHeader({
  label,
  currentStep,
  mode,
}: {
  label: string;
  currentStep: number;
  mode: "question" | "contact" | "review";
}) {
  const total = QUESTIONS.length;
  return (
    <div className="apply-progress-head">
      <div className="apply-progress-row">
        <p className="apply-progress-label">{label}</p>
        <p className="apply-progress-count">{currentStep} of {total}</p>
      </div>
      <div
        className="apply-trace"
        role="progressbar"
        aria-label="Application progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={currentStep}
        aria-valuetext={
          mode === "review"
            ? `Summary, ${total} of ${total}`
            : mode === "contact"
              ? `Contact, after question ${total} of ${total}`
              : `Question ${currentStep} of ${total}, ${label}`
        }
      >
        {QUESTIONS.map((_, i) => {
          let cls = "";
          if (mode === "review") cls = "done";
          else if (mode === "contact") cls = i < total - 1 ? "done" : "now";
          else cls = i < currentStep - 1 ? "done" : i === currentStep - 1 ? "now" : "";
          return <span key={i} className={cls} />;
        })}
      </div>
    </div>
  );
}

function ChoiceTile({
  name,
  value,
  type,
  checked,
  onToggle,
  showPlatformIcon = false,
}: {
  name: string;
  value: string;
  type: "radio" | "checkbox";
  checked: boolean;
  onToggle: () => void;
  showPlatformIcon?: boolean;
}) {
  const id = `${name}-${value.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  const isOther = value === "Other";
  return (
    <label
      className={showPlatformIcon ? "apply-choice apply-choice--platform" : "apply-choice"}
      htmlFor={id}
    >
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        checked={checked}
        onChange={onToggle}
        aria-label={value}
      />
      {isOther && !showPlatformIcon ? (
        <span className="apply-choice-indicator" aria-hidden="true">
          <CheckIcon size={13} />
        </span>
      ) : null}
      {showPlatformIcon ? (
        <span className="apply-platform-icon" aria-hidden="true">
          {isOther ? (
            <span className="apply-choice-indicator">
              <CheckIcon size={13} />
            </span>
          ) : (
            <PlatformIcon name={value} />
          )}
        </span>
      ) : null}
      <span className="apply-choice-text">{value}</span>
    </label>
  );
}

function SocialPanel({
  prefix,
  social,
  setSocial,
  hideHandle = false,
  collapseWhenCaptured = false,
}: {
  prefix: string;
  social: ApplicationSocial;
  setSocial: (next: ApplicationSocial) => void;
  hideHandle?: boolean;
  collapseWhenCaptured?: boolean;
}) {
  const [editing, setEditing] = useState(!collapseWhenCaptured || !hasSocialData(social));

  const editor = (
    <div>
      <fieldset className="apply-field">
        <legend className="apply-field-label">
          Which platforms? <span className="apply-optional">Pick any.</span>
        </legend>
        <div className="apply-choices chips">
          {PLATFORMS.map((p) => (
            <ChoiceTile
              key={p}
              name={`${prefix}Platform`}
              value={p}
              type="checkbox"
              checked={social.platforms.includes(p)}
              showPlatformIcon
              onToggle={() =>
                setSocial({ ...social, platforms: toggleList(social.platforms, p) })
              }
            />
          ))}
        </div>
      </fieldset>
      {social.platforms.includes("Other") ? (
        <div className="apply-reveal">
          <div className="apply-field">
            <label htmlFor={`${prefix}PlatformOther`}>
              Tell us more <span className="apply-optional">(optional)</span>
            </label>
            <input
              type="text"
              id={`${prefix}PlatformOther`}
              maxLength={LIMITS.shortText}
              autoComplete="off"
              placeholder="Which platform?"
              value={social.platformOther}
              onChange={(e) => setSocial({ ...social, platformOther: e.target.value })}
            />
          </div>
        </div>
      ) : null}
      {!hideHandle ? (
        <div className="apply-field">
          <label htmlFor={`${prefix}Handle`}>
            Handle or link <span className="apply-optional">(optional)</span>
          </label>
          <input
            type="text"
            id={`${prefix}Handle`}
            maxLength={LIMITS.link}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="@yourbusiness"
            value={social.handle}
            onChange={(e) => setSocial({ ...social, handle: e.target.value })}
          />
        </div>
      ) : null}
      <fieldset className="apply-field">
        <legend className="apply-field-label">
          How often do you post? <span className="apply-optional">(optional)</span>
        </legend>
        <div className="apply-choices chips wide">
          {RHYTHMS.map((r) => (
            <ChoiceTile
              key={r}
              name={`${prefix}Rhythm`}
              value={r}
              type="radio"
              checked={social.rhythm === r}
              onToggle={() => setSocial({ ...social, rhythm: r })}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="apply-reveal">
      {collapseWhenCaptured && hasSocialData(social) && !editing ? (
        <div className="apply-social-summary">
          <p>Already shared: {socialSummaryText(social)}</p>
          <button type="button" className="apply-text-btn" onClick={() => setEditing(true)}>
            Change
          </button>
        </div>
      ) : (
        <>
          {editor}
          {collapseWhenCaptured && hasSocialData(social) ? (
            <button type="button" className="apply-text-btn" onClick={() => setEditing(false)}>
              Done
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p className="apply-field-error" id={`${id}-error`} role="alert">
      {msg}
    </p>
  );
}

export function ApplyFlow() {
  const [skeletonDone, setSkeletonDone] = useState(false);
  const [screen, setScreen] = useState<Screen>("start");
  const [index, setIndex] = useState(0);
  const [returnToReview, setReturnToReview] = useState(false);
  const [answers, setAnswers] = useState<ApplicationAnswers>(blankAnswers);
  const [social, setSocial] = useState<ApplicationSocial>(blankSocial);
  const [contact, setContact] = useState<ApplicationContact>(blankContact);
  const [hp, setHp] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [contactError, setContactError] = useState("");
  const [contactFieldErrors, setContactFieldErrors] = useState<Record<string, string>>({});
  const [contactAttempt, setContactAttempt] = useState(0);
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitStatus, setSubmitStatus] = useState("");
  const [submitErrorCode, setSubmitErrorCode] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [prefillDoor, setPrefillDoor] = useState<ServiceDoor | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const submitGuardRef = useRef(false);
  const [submitCooldown, setSubmitCooldown] = useState(false);
  const lastStepTrackedRef = useRef<number>(0);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const answerAreaRef = useRef<HTMLDivElement | null>(null);

  // Apply prefill (P2): a service door picked with Gon prefills one
  // Q9 answer. Non-PII only, clearable below, and never read when
  // consent is declined or DNT/GPC is on.
  useEffect(() => {
    try {
      if (!canPersistVisitor(readAnalyticsConsent(), privacyBlocked())) {
        window.localStorage.removeItem(VISITOR_STORAGE_KEY);
        return;
      }
      const visitor = parseVisitorState(
        window.localStorage.getItem(VISITOR_STORAGE_KEY),
      ) as VisitorState | null;
      const prefill = visitor?.serviceDoor ? applyPrefillForDoor(visitor.serviceDoor) : null;
      if (visitor?.serviceDoor && prefill) {
        setPrefillDoor(visitor.serviceDoor);
        setAnswers((prev) =>
          prev.q9.picked.length ? prev : { ...prev, q9: { ...prev.q9, picked: [prefill] } },
        );
      }
    } catch {
      /* storage unavailable: no prefill, form works as before */
    }
  }, []);

  function clearSavedChoice() {
    try {
      window.localStorage.removeItem(VISITOR_STORAGE_KEY);
    } catch {
      /* storage unavailable: nothing stored to clear */
    }
    const prefill = prefillDoor ? applyPrefillForDoor(prefillDoor) : null;
    if (prefill) {
      setAnswers((prev) => ({
        ...prev,
        q9: { ...prev.q9, picked: prev.q9.picked.filter((item) => item !== prefill) },
      }));
    }
    setPrefillDoor(null);
  }

  useEffect(() => {
    setSkeletonDone(true);
    const t = window.setTimeout(() => setSkeletonDone(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!contactAttempt) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".apply-contact-screen .apply-field.is-invalid, .apply-contact-screen .apply-consent-wrap.is-invalid").forEach((el) => {
      el.classList.remove("apply-shake");
      void (el as HTMLElement).offsetWidth;
      el.classList.add("apply-shake");
    });
  }, [contactAttempt]);

  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
    if (screen === "question") {
      const stepNum = index + 1;
      if (lastStepTrackedRef.current !== stepNum) {
        lastStepTrackedRef.current = stepNum;
        trackApplyStep(stepNum);
      }
    }
  }, [screen, index]);

  // Mobile: tapping a field scrolls it above keyboard + sticky footer.
  const scrollFieldIntoView = useCallback((el: HTMLElement) => {
    const run = () => {
      if (!document.contains(el)) return;
      const vv = window.visualViewport;
      const viewTop = vv ? vv.offsetTop : 0;
      const viewBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
      const nav = document.querySelector(".apply-nav-row");
      const navH = nav ? nav.getBoundingClientRect().height : 0;
      const rect = el.getBoundingClientRect();
      const margin = 16;
      const limit = viewBottom - navH - margin;
      let delta = 0;
      if (rect.bottom > limit) delta = rect.bottom - limit;
      else if (rect.top < viewTop + margin) delta = rect.top - (viewTop + margin);
      if (delta) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
      }
    };
    window.setTimeout(run, 320);
    window.setTimeout(run, 650);
  }, []);

  const handleShellFocus = useCallback(
    (ev: React.FocusEvent) => {
      const t = ev.target as HTMLElement;
      const isText =
        t.tagName === "TEXTAREA" ||
        (t.tagName === "INPUT" && !["checkbox", "radio", "hidden"].includes((t as HTMLInputElement).type));
      if (!isText) return;
      if (!window.matchMedia("(max-width: 959px)").matches) return;
      scrollFieldIntoView(t);
      const vv = window.visualViewport;
      if (vv) {
        const onResize = () => scrollFieldIntoView(t);
        vv.addEventListener("resize", onResize);
        window.setTimeout(() => vv.removeEventListener("resize", onResize), 1200);
      }
    },
    [scrollFieldIntoView],
  );

  const handleNext = useCallback(() => {
    const err = validateStep(index, answers);
    if (err) {
      setQuestionError(err);
      const firstInput = answerAreaRef.current?.querySelector<HTMLElement>(
        "textarea, input:not([disabled])",
      );
      firstInput?.focus({ preventScroll: true });
      if (firstInput) scrollFieldIntoView(firstInput);
      return;
    }
    setQuestionError("");
    if (returnToReview) {
      setReturnToReview(false);
      setScreen("review");
    } else if (index < QUESTIONS.length - 1) {
      setIndex((prev) => prev + 1);
    } else {
      setScreen("contact");
    }
  }, [index, answers, returnToReview, scrollFieldIntoView]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (screen !== "question" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const t = ev.target as HTMLElement | null;
      const typing =
        t &&
        (t.tagName === "TEXTAREA" ||
          t.isContentEditable ||
          (t.tagName === "INPUT" &&
            !["checkbox", "radio"].includes((t as HTMLInputElement).type)));
      if (typing) return;
      if (/^[1-9]$/.test(ev.key)) {
        const inputs = Array.from(
          answerAreaRef.current?.querySelectorAll<HTMLInputElement>(
            'input[type="checkbox"], input[type="radio"]',
          ) ?? [],
        ).filter((el) => el.offsetParent !== null);
        const pick = inputs[Number(ev.key) - 1];
        if (pick) {
          ev.preventDefault();
          pick.click();
          pick.focus();
        }
      } else if (ev.key === "Enter" && !(t && t.tagName === "BUTTON")) {
        ev.preventDefault();
        handleNext();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [screen, handleNext]);

  function startFlow() {
    trackApplyStart();
    startedAtRef.current = Date.now();
    lastStepTrackedRef.current = 0;
    setIndex(0);
    setReturnToReview(false);
    setQuestionError("");
    setScreen("question");
  }

  function handleBackFromQuestion() {
    setQuestionError("");
    if (returnToReview) {
      setReturnToReview(false);
      setScreen("review");
    } else if (index === 0) {
      setScreen("start");
    } else {
      setIndex((prev) => prev - 1);
    }
  }

  function handleContactSubmit(ev: FormEvent) {
    ev.preventDefault();
    const fieldErrs = validateContactFields(contact);
    const firstId = ["cName", "cEmail", "cPhone", "consentBox"].find((id) => fieldErrs[id]);
    if (firstId) {
      setContactFieldErrors(fieldErrs);
      setContactError("");
      setContactAttempt((n) => n + 1);
      const el = document.getElementById(firstId);
      el?.focus({ preventScroll: true });
      // Scroll the whole field/consent wrap (label + error), not just the
      // input, so the error text clears the sticky footer too.
      const wrap = el?.closest<HTMLElement>(".apply-field, .apply-consent-wrap");
      if (wrap ?? el) scrollFieldIntoView((wrap ?? el) as HTMLElement);
      return;
    }
    setContactFieldErrors({});
    setContactError("");
    setReturnToReview(false);
    setScreen("review");
  }

  function buildDraftMailto() {
    const summaryLines = QUESTIONS.map((q, i) => `${q.short}: ${answerSummary(i, answers)}`);
    if (hasSocialData(social)) summaryLines.splice(2, 0, `Social: ${socialSummaryText(social)}`);
    return buildMailtoFallback({ contact, summaryLines });
  }

  async function handleSubmitApplication() {
    // Client cooldown (P2): one in-flight submit, 5s pause after a
    // failed attempt. Server per-IP 30s cooldown stays the authority.
    if (submitGuardRef.current || submitCooldown) return;
    if (submitState === "loading" || submitState === "success") return;

    // Validate all 12 steps before sending; invalid NEVER triggers success morph.
    for (let i = 0; i < QUESTIONS.length; i++) {
      const err = validateStep(i, answers);
      if (err) {
        setIndex(i);
        setReturnToReview(true);
        setQuestionError(err);
        setScreen("question");
        return;
      }
    }

    const cProb = validateContact(contact);
    if (cProb) {
      setReturnToReview(true);
      setContactError(cProb[0]);
      setScreen("contact");
      window.setTimeout(() => document.getElementById(cProb[1])?.focus(), 0);
      return;
    }

    setSubmitErrorCode("");
    setSubmitStatus("Sending application...");
    setSubmitState("loading");
    submitGuardRef.current = true;

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startedAt: startedAtRef.current,
          hp,
          contact,
          answers,
          social,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
        message?: string;
      };

      if (!res.ok || json.ok !== true) {
        const code = json.error || `http_${res.status}`;
        setSubmitState("error");
        setSubmitCooldown(true);
        window.setTimeout(() => setSubmitCooldown(false), 5_000);
        setSubmitErrorCode(code);
        track("apply_error", { code });
        if (code === "delivery_not_configured") {
          setSubmitStatus("Online submission is not configured yet. Your answers are preserved below.");
        } else if (code === "too_fast") {
          setSubmitStatus("Please wait a few seconds and try submitting again. Your answers are saved.");
        } else if (code === "rate_limited") {
          setSubmitStatus("Too many attempts from this connection. Please wait a minute or send by email below.");
        } else {
          setSubmitStatus(
            json.message || "Could not send your application right now. Your answers are preserved below.",
          );
        }
        return;
      }

      setApplicationId(json.id || "");
      setSubmitState("success");
      setSubmitStatus("Application received.");
      track("apply_submit");
      trackApplyComplete();

      window.setTimeout(() => {
        setSubmitState("idle");
        setSubmitStatus("");
        setScreen("done");
      }, 950);
    } catch {
      setSubmitState("error");
      setSubmitCooldown(true);
      window.setTimeout(() => setSubmitCooldown(false), 5_000);
      setSubmitErrorCode("network_error");
      track("apply_error", { code: "network_error" });
      setSubmitStatus("Connection problem while sending. Your answers are preserved below.");
    } finally {
      submitGuardRef.current = false;
    }
  }

  function restartAll() {
    setAnswers(blankAnswers());
    setSocial(blankSocial());
    setContact(blankContact());
    setHp("");
    setIndex(0);
    setReturnToReview(false);
    setQuestionError("");
    setContactError("");
    setSubmitState("idle");
    setSubmitStatus("");
    setSubmitErrorCode("");
    setApplicationId("");
    lastStepTrackedRef.current = 0;
    startedAtRef.current = Date.now();
    setScreen("start");
  }

  function applyStarter(text: string) {
    if (index === 0 && !answers.q1.text.includes(text.trim())) {
      setAnswers({ ...answers, q1: { ...answers.q1, text: `${text}${answers.q1.text}` } });
    } else if (index === 3 && !answers.q4.text.includes(text.trim())) {
      setAnswers({ ...answers, q4: { ...answers.q4, text: `${text}${answers.q4.text}` } });
    } else if (index === 4 && !answers.q5.text.includes(text.trim())) {
      setAnswers({ ...answers, q5: { ...answers.q5, text: `${text}${answers.q5.text}` } });
    } else if (index === 5 && !answers.q6.text.includes(text.trim())) {
      setAnswers({ ...answers, q6: { ...answers.q6, text: `${text}${answers.q6.text}` } });
    } else if (index === 7 && !answers.q8.text.includes(text.trim())) {
      setAnswers({ ...answers, q8: { ...answers.q8, text: `${text}${answers.q8.text}` } });
    } else if (index === 9 && !answers.q10.includes(text.trim())) {
      setAnswers({ ...answers, q10: `${text}${answers.q10}` });
    } else if (index === 11 && !answers.q12.includes(text.trim())) {
      setAnswers({ ...answers, q12: `${text}${answers.q12}` });
    }
    window.setTimeout(() => document.getElementById("answerText")?.focus(), 0);
  }

  const item = QUESTIONS[index];
  // Continue stays greyed out until this step has a usable answer
  // (typed or selected) on every step (Marco Dec 31). Optional step
  // 12 validates empty, so it never blocks skipping.
  const stepReady = validateStep(index, answers) === "";
  const contactReady = validateContact(contact) === null;

  // Summary diagnostics
  const summaryMissing: string[] = [];
  if (answers.q2.none && !hasSocialData(social)) summaryMissing.push("no online presence yet");
  const socialRelevant =
    hasSocialData(social) ||
    answers.q3.picked.includes("Social media") ||
    answers.q9.picked.includes("Social content that works");
  if (socialRelevant && !social.platforms.length) summaryMissing.push("social platforms not named");
  if (socialRelevant && !social.handle && !social.link) summaryMissing.push("social handle/link not shared");
  if (socialRelevant && !social.rhythm) summaryMissing.push("posting rhythm not shared");
  if (answers.q3.picked.includes("Other") && !answers.q3.other.trim()) summaryMissing.push('"Other" channel not explained');
  if (answers.q9.picked.includes("Other") && !answers.q9.other.trim()) summaryMissing.push('"Other" help not explained');
  if (answers.q7.tracked.includes("None yet") || answers.q7.tracked.includes("Not sure")) {
    summaryMissing.push("no numbers tracked yet");
  }
  if (answers.q11.budget === "Maybe") summaryMissing.push("Discovery budget unclear");
  if (answers.q11.budget === "No") summaryMissing.push("Discovery out of range");
  if (!answers.q2.tools.trim()) summaryMissing.push("tools/platforms not named");
  if (!answers.q6.handler.trim()) summaryMissing.push("who handles inquiries not named");
  if (!answers.q11.access || answers.q11.access !== "Ready to share") summaryMissing.push("access/assets to locate");
  const unansweredCount = QUESTIONS.filter((_, i) => answerSummary(i, answers) === "Not answered yet").length;
  if (unansweredCount) {
    summaryMissing.unshift(`${unansweredCount} ${unansweredCount === 1 ? "question" : "questions"} not answered`);
  }

  const flags: string[] = [];
  if (answers.q11.budget === "No") flags.push("Discovery out of range");
  if (answers.q11.budget === "Maybe") flags.push("budget unsure");
  if (answers.q11.when === "Just exploring") flags.push("exploring, not urgent");
  if (answers.q2.none && hasSocialData(social)) flags.push("said no links, but social is shared");
  if (answers.q9.picked.includes("Not sure yet")) flags.push("wants guidance");
  if (answers.q1.who === "For a client / partner") flags.push("for a client / partner");

  const capGroups: string[] = [];
  if (answers.q9.picked.length) {
    for (const g of Q9_GROUPS) {
      if (g[1].some((opt) => answers.q9.picked.includes(opt))) capGroups.push(g[0]);
    }
    if (answers.q9.picked.includes("Other")) capGroups.push("Other");
    if (answers.q9.picked.includes("Not sure yet")) capGroups.push("Wants guidance");
  }

  const nextStepNote =
    answers.q11.budget === "No"
      ? "Marco replies honestly about fit and budget first. No pressure either way."
      : answers.q11.budget === "Maybe"
        ? "Marco reviews fit and budget, then replies before anything is booked."
        : answers.q11.when === "Just exploring"
          ? "Marco reviews, then sends a low-pressure reply with one useful observation."
          : "Marco reviews at hello@serranosignal.com and replies with fit and the Discovery next step.";

  return (
    <div className="apply-shell" onFocusCapture={handleShellFocus}>
      <div className={`apply-skeleton${skeletonDone ? " is-done" : ""}`} aria-hidden="true">
        <div className="apply-sk-wrap">
          <div className="apply-sk apply-sk-photo" />
          <div className="apply-sk apply-sk-line" />
          <div className="apply-sk apply-sk-line short" />
          <div className="apply-sk apply-sk-cta" />
        </div>
      </div>
      <p className="apply-sr-only" role="status" aria-live="polite">
        {skeletonDone ? "Ready." : "Loading."}
      </p>

      <main className="apply-main" aria-busy={!skeletonDone}>
        {screen === "start" ? (
          <section className="apply-screen apply-narrow" aria-labelledby="apply-start-h">
            <header className="apply-brand" aria-label="Serrano Signal">
              <img src="/apply/serrano-signal-mark.svg" alt="Serrano Signal logo" width={118} height={60} />
              <div>
                <p className="apply-brand-name">
                  Serrano <span>Signal</span>
                </p>
                <p className="apply-brand-sub">Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow.</p>
              </div>
            </header>
            <figure className="apply-photo">
              <img
                src="/apply/coffee-croissant.webp"
                alt="Two cups of coffee and a croissant on a cafe table beside an open notebook"
                width={2048}
                height={1152}
              />
            </figure>
            <h1 id="apply-start-h" ref={headingRef} tabIndex={-1} className="apply-start-h">
              People find you. Then something makes them hesitate.
            </h1>
            <p className="apply-promise">
              Tell Marco where customers stall, and what better would look like.
            </p>
            {prefillDoor ? (
              <div className="apply-prefill-note">
                <p>
                  Saved choice: {SERVICE_DOOR_LABELS[prefillDoor]}. One answer is prefilled for
                  you. Change it anytime.
                </p>
                <button type="button" className="apply-prefill-clear" onClick={clearSavedChoice}>
                  Clear saved choice
                </button>
              </div>
            ) : null}
            <div className="apply-start-actions">
              <button
                type="button"
                className="apply-btn primary apply-start-btn is-magnetic"
                onClick={startFlow}
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse") return;
                  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
                  const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
                  event.currentTarget.style.setProperty("--mag-x", `${x.toFixed(1)}px`);
                  event.currentTarget.style.setProperty("--mag-y", `${y.toFixed(1)}px`);
                }}
                onPointerLeave={(event) => {
                  event.currentTarget.style.setProperty("--mag-x", "0px");
                  event.currentTarget.style.setProperty("--mag-y", "0px");
                }}
              >
                Start
              </button>
              <p className="apply-quiet">12 questions, about 4 minutes.</p>
              <p className="apply-quiet">Prefer a call? <a href="https://calendly.com/mhmjay15/30min" target="_blank" rel="noopener noreferrer">Book 30 minutes with Marco</a> instead.</p>
            </div>
            <p className="apply-price-line">
              Founding Client Discovery $400 / standard Discovery $600. Nothing charged before written confirmation.
            </p>
            <div className="apply-start-links">
              <Link href="/privacy/">Privacy</Link>
              <Link href="/terms/">Terms</Link>
              <Link href="/">Back to portfolio</Link>
            </div>
          </section>
        ) : null}

        {screen === "question" ? (
          <section className="apply-screen apply-question-screen" aria-labelledby="apply-q-h">
            <div className="apply-q-rail">
              <ProgressHeader label={PARTS[item.m]} currentStep={index + 1} mode="question" />
            </div>

            <div key={index}>
              <h2 id="apply-q-h" ref={headingRef} tabIndex={-1} className="apply-question">
                {item.q}
              </h2>
              <p className="apply-why">{item.why}</p>

              <div className="apply-answer" ref={answerAreaRef}>
                {item.type === "offer" ? (
                  <>
                    <fieldset className="apply-field">
                      <legend className="apply-field-label">
                        This is for <span className="apply-optional">Pick one.</span>
                      </legend>
                      <div className="apply-choices compact">
                        {WHO_OPTIONS.map((o) => (
                          <ChoiceTile
                            key={o}
                            name="who"
                            value={o}
                            type="radio"
                            checked={answers.q1.who === o}
                            onToggle={() => setAnswers({ ...answers, q1: { ...answers.q1, who: o } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <div className="apply-field">
                      <label htmlFor="answerText">{item.label}</label>
                      <div className="apply-starters" aria-label="Sentence starters">
                        {(STARTERS[0] || []).map((st) => (
                          <button key={st} type="button" onClick={() => applyStarter(st)}>
                            &ldquo;{st.trim()}...&rdquo;
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="answerText"
                        maxLength={LIMITS.notes}
                        autoCapitalize="sentences"
                        placeholder={item.placeholder}
                        value={answers.q1.text}
                        onChange={(e) => setAnswers({ ...answers, q1: { ...answers.q1, text: e.target.value } })}
                      />
                    </div>
                    <div className="apply-field">
                      <label htmlFor="offerArea">
                        Where are your customers? <span className="apply-optional">(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="offerArea"
                        maxLength={LIMITS.address}
                        autoComplete="off"
                        placeholder="City, service area, or online"
                        value={answers.q1.area}
                        onChange={(e) => setAnswers({ ...answers, q1: { ...answers.q1, area: e.target.value } })}
                      />
                    </div>
                  </>
                ) : null}

                {item.type === "links" ? (
                  <>
                    <label className="apply-check-row" htmlFor="linkNone">
                      <input
                        type="checkbox"
                        id="linkNone"
                        checked={answers.q2.none}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          if (checked) {
                            setSocial(blankSocial());
                            setAnswers({
                              ...answers,
                              q2: { ...answers.q2, none: true, website: "", google: "", social: "", other: "" },
                            });
                          } else {
                            setAnswers({ ...answers, q2: { ...answers.q2, none: false } });
                          }
                        }}
                      />
                      <span className="apply-check-box" aria-hidden="true">
                        <CheckIcon />
                      </span>
                      <span>I don&apos;t have any links yet</span>
                    </label>
                    <div className="apply-link-grid">
                      <div className="apply-field">
                        <label htmlFor="linkWebsite">Website</label>
                        <input
                          type="url"
                          id="linkWebsite"
                          inputMode="url"
                          autoComplete="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={LIMITS.link}
                          disabled={answers.q2.none}
                          placeholder="yourbusiness.com"
                          value={answers.q2.website}
                          onChange={(e) => setAnswers({ ...answers, q2: { ...answers.q2, website: e.target.value } })}
                        />
                      </div>
                      <div className="apply-field">
                        <label htmlFor="linkGoogle">Google profile</label>
                        <input
                          type="url"
                          id="linkGoogle"
                          inputMode="url"
                          autoComplete="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={LIMITS.link}
                          disabled={answers.q2.none}
                          placeholder="Paste your Google Maps link"
                          value={answers.q2.google}
                          onChange={(e) => setAnswers({ ...answers, q2: { ...answers.q2, google: e.target.value } })}
                        />
                      </div>
                      <div className="apply-field">
                        <label htmlFor="linkSocial">Social profile link or @handle</label>
                        <input
                          type="text"
                          id="linkSocial"
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={LIMITS.link}
                          disabled={answers.q2.none}
                          placeholder="@yourbusiness or instagram.com/you"
                          value={answers.q2.social}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAnswers({ ...answers, q2: { ...answers.q2, social: val } });
                            setSocial({ ...social, link: val.trim() });
                          }}
                        />
                      </div>
                      <div className="apply-field">
                        <label htmlFor="linkOther">Other link</label>
                        <input
                          type="url"
                          id="linkOther"
                          inputMode="url"
                          autoComplete="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          maxLength={LIMITS.link}
                          disabled={answers.q2.none}
                          value={answers.q2.other}
                          onChange={(e) => setAnswers({ ...answers, q2: { ...answers.q2, other: e.target.value } })}
                        />
                      </div>
                    </div>
                    <div className="apply-field">
                      <label htmlFor="linkTools">
                        Tools you use today <span className="apply-optional">(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="linkTools"
                        maxLength={LIMITS.link}
                        autoComplete="off"
                        placeholder="Site builder, booking, CRM/email, payments, analytics"
                        value={answers.q2.tools}
                        onChange={(e) => setAnswers({ ...answers, q2: { ...answers.q2, tools: e.target.value } })}
                      />
                    </div>
                    {!answers.q2.none && (answers.q2.social.trim() || hasSocialData(social)) ? (
                      <SocialPanel
                        prefix="q2social"
                        social={social}
                        setSocial={setSocial}
                        hideHandle
                        collapseWhenCaptured
                      />
                    ) : null}
                  </>
                ) : null}

                {item.type === "channels" ? (
                  <>
                    <fieldset>
                      <legend className="apply-sr-only">{item.q}</legend>
                      <div className="apply-choices">
                        {(item.options || []).map((o) => (
                          <ChoiceTile
                            key={o}
                            name="choice"
                            value={o}
                            type="checkbox"
                            checked={answers.q3.picked.includes(o)}
                            onToggle={() =>
                              setAnswers({
                                ...answers,
                                q3: { ...answers.q3, picked: toggleList(answers.q3.picked, o, true) },
                              })
                            }
                          />
                        ))}
                      </div>
                    </fieldset>
                    {answers.q3.picked.includes("Other") ? (
                      <div className="apply-reveal">
                        <div className="apply-field">
                          <label htmlFor="otherText">
                            Tell us more <span className="apply-optional">(optional)</span>
                          </label>
                          <input
                            type="text"
                            id="otherText"
                            maxLength={LIMITS.other}
                            autoComplete="off"
                            placeholder="Example: a local Facebook group"
                            value={answers.q3.other}
                            onChange={(e) => setAnswers({ ...answers, q3: { ...answers.q3, other: e.target.value } })}
                          />
                        </div>
                      </div>
                    ) : null}
                    {answers.q3.picked.includes("Social media") ? (
                      <SocialPanel prefix="q3social" social={social} setSocial={setSocial} collapseWhenCaptured />
                    ) : null}
                  </>
                ) : null}

                {item.type === "journey" ? (
                  <>
                    <fieldset>
                      <legend className="apply-sr-only">{item.q}</legend>
                      <div className="apply-choices compact">
                        {(item.options || []).map((o) => (
                          <ChoiceTile
                            key={o}
                            name="choice"
                            value={o}
                            type="radio"
                            checked={answers.q4.picked.includes(o)}
                            onToggle={() => setAnswers({ ...answers, q4: { ...answers.q4, picked: [o] } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <div className="apply-field" style={{ marginTop: 16 }}>
                      <label htmlFor="answerText">{item.label}</label>
                      <div className="apply-starters" aria-label="Sentence starters">
                        {(STARTERS[3] || []).map((st) => (
                          <button key={st} type="button" onClick={() => applyStarter(st)}>
                            &ldquo;{st.trim()}...&rdquo;
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="answerText"
                        className="small"
                        maxLength={LIMITS.notes}
                        autoCapitalize="sentences"
                        placeholder={item.placeholder}
                        value={answers.q4.text}
                        onChange={(e) => setAnswers({ ...answers, q4: { ...answers.q4, text: e.target.value } })}
                      />
                    </div>
                  </>
                ) : null}

                {item.type === "leak" ? (
                  <>
                    <fieldset>
                      <legend className="apply-sr-only">{item.q}</legend>
                      <div className="apply-choices compact">
                        {(item.options || []).map((o) => (
                          <ChoiceTile
                            key={o}
                            name="choice"
                            value={o}
                            type="checkbox"
                            checked={answers.q5.picked.includes(o)}
                            onToggle={() =>
                              setAnswers({
                                ...answers,
                                q5: { ...answers.q5, picked: toggleList(answers.q5.picked, o) },
                              })
                            }
                          />
                        ))}
                      </div>
                    </fieldset>
                    {answers.q5.picked.includes("Other") ? (
                      <div className="apply-reveal">
                        <div className="apply-field">
                          <label htmlFor="otherText">
                            Tell us more <span className="apply-optional">(optional)</span>
                          </label>
                          <input
                            type="text"
                            id="otherText"
                            maxLength={LIMITS.other}
                            autoComplete="off"
                            placeholder="Where else do they stall?"
                            value={answers.q5.other}
                            onChange={(e) => setAnswers({ ...answers, q5: { ...answers.q5, other: e.target.value } })}
                          />
                        </div>
                      </div>
                    ) : null}
                    <div className="apply-field" style={{ marginTop: 16 }}>
                      <label htmlFor="answerText">
                        {item.label} <span className="apply-optional">(optional)</span>
                      </label>
                      <div className="apply-starters" aria-label="Sentence starters">
                        {(STARTERS[4] || []).map((st) => (
                          <button key={st} type="button" onClick={() => applyStarter(st)}>
                            &ldquo;{st.trim()}...&rdquo;
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="answerText"
                        className="small"
                        maxLength={LIMITS.notes}
                        autoCapitalize="sentences"
                        placeholder={item.placeholder}
                        value={answers.q5.text}
                        onChange={(e) => setAnswers({ ...answers, q5: { ...answers.q5, text: e.target.value } })}
                      />
                    </div>
                  </>
                ) : null}

                {item.type === "tried" ? (
                  <>
                    <div className="apply-field">
                      <label htmlFor="answerText">{item.label}</label>
                      <div className="apply-starters" aria-label="Sentence starters">
                        {(STARTERS[5] || []).map((st) => (
                          <button key={st} type="button" onClick={() => applyStarter(st)}>
                            &ldquo;{st.trim()}...&rdquo;
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="answerText"
                        maxLength={LIMITS.notes}
                        autoCapitalize="sentences"
                        placeholder={item.placeholder}
                        value={answers.q6.text}
                        onChange={(e) => setAnswers({ ...answers, q6: { ...answers.q6, text: e.target.value } })}
                      />
                    </div>
                    <div className="apply-pair-grid">
                      <div className="apply-field">
                        <label htmlFor="triedHandler">
                          Who handles inquiries? <span className="apply-optional">(optional)</span>
                        </label>
                        <input
                          type="text"
                          id="triedHandler"
                          maxLength={LIMITS.shortText}
                          autoComplete="off"
                          placeholder="Me, front desk, a team"
                          value={answers.q6.handler}
                          onChange={(e) => setAnswers({ ...answers, q6: { ...answers.q6, handler: e.target.value } })}
                        />
                      </div>
                      <div className="apply-field">
                        <label htmlFor="triedReply">
                          Typical reply time <span className="apply-optional">(optional)</span>
                        </label>
                        <input
                          type="text"
                          id="triedReply"
                          maxLength={LIMITS.shortText}
                          autoComplete="off"
                          placeholder="Minutes, same day, a few days"
                          value={answers.q6.reply}
                          onChange={(e) => setAnswers({ ...answers, q6: { ...answers.q6, reply: e.target.value } })}
                        />
                      </div>
                    </div>
                  </>
                ) : null}

                {item.type === "numbers" ? (
                  <>
                    <fieldset>
                      <legend className="apply-sr-only">{item.q}</legend>
                      <div className="apply-choices">
                        {(item.options || []).map((o) => (
                          <ChoiceTile
                            key={o}
                            name="choice"
                            value={o}
                            type="checkbox"
                            checked={answers.q7.tracked.includes(o)}
                            onToggle={() => {
                              const next = toggleList(answers.q7.tracked, o, true);
                              const excl = next.includes("None yet") || next.includes("Not sure");
                              setAnswers({
                                ...answers,
                                q7: {
                                  ...answers.q7,
                                  tracked: next,
                                  inquiries: excl ? "" : answers.q7.inquiries,
                                  value: excl ? "" : answers.q7.value,
                                },
                              });
                            }}
                          />
                        ))}
                      </div>
                    </fieldset>
                    {answers.q7.tracked.includes("Other") ? (
                      <div className="apply-reveal">
                        <div className="apply-field">
                          <label htmlFor="otherText">
                            Tell us more <span className="apply-optional">(optional)</span>
                          </label>
                          <input
                            type="text"
                            id="otherText"
                            maxLength={LIMITS.other}
                            autoComplete="off"
                            placeholder="What else do you track?"
                            value={answers.q7.other}
                            onChange={(e) => setAnswers({ ...answers, q7: { ...answers.q7, other: e.target.value } })}
                          />
                        </div>
                      </div>
                    ) : null}
                    {answers.q7.tracked.length > 0 &&
                    !answers.q7.tracked.includes("None yet") &&
                    !answers.q7.tracked.includes("Not sure") ? (
                      <div className="apply-sub-fields">
                        <div className="apply-sub-grid">
                          <div className="apply-field">
                            <label htmlFor="numInquiries">Monthly inquiries</label>
                            <input
                              type="text"
                              id="numInquiries"
                              inputMode="numeric"
                              maxLength={40}
                              autoComplete="off"
                              placeholder="40"
                              value={answers.q7.inquiries}
                              onChange={(e) =>
                                setAnswers({ ...answers, q7: { ...answers.q7, inquiries: e.target.value } })
                              }
                            />
                          </div>
                          <div className="apply-field">
                            <label htmlFor="numValue">Average sale ($)</label>
                            <input
                              type="text"
                              id="numValue"
                              inputMode="decimal"
                              maxLength={40}
                              autoComplete="off"
                              placeholder="250"
                              value={answers.q7.value}
                              onChange={(e) => setAnswers({ ...answers, q7: { ...answers.q7, value: e.target.value } })}
                            />
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : null}

                {item.type === "protect" ? (
                  <>
                    <div className="apply-field">
                      <label htmlFor="answerText">{item.label}</label>
                      <div className="apply-starters" aria-label="Sentence starters">
                        {(STARTERS[7] || []).map((st) => (
                          <button key={st} type="button" onClick={() => applyStarter(st)}>
                            &ldquo;{st.trim()}...&rdquo;
                          </button>
                        ))}
                      </div>
                      <textarea
                        id="answerText"
                        maxLength={LIMITS.notes}
                        autoCapitalize="sentences"
                        placeholder={item.placeholder}
                        value={answers.q8.text}
                        onChange={(e) => setAnswers({ ...answers, q8: { ...answers.q8, text: e.target.value } })}
                      />
                    </div>
                    <div className="apply-field">
                      <label htmlFor="protectConstraints">
                        Limits to respect <span className="apply-optional">(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="protectConstraints"
                        maxLength={LIMITS.other}
                        autoComplete="off"
                        placeholder="Brand, domain/hosting, content, team time, rules"
                        value={answers.q8.constraints}
                        onChange={(e) =>
                          setAnswers({ ...answers, q8: { ...answers.q8, constraints: e.target.value } })
                        }
                      />
                    </div>
                  </>
                ) : null}

                {item.type === "multi" ? (
                  <>
                    <fieldset>
                      <legend className="apply-sr-only">{item.q}</legend>
                      {(item.groups as Array<[string, string[]]> | undefined || []).map((g) => (
                        <div key={g[0]} className="apply-choice-group">
                          <p className="apply-group-label">{g[0]}</p>
                          <div className="apply-choices compact help-grid">
                            {g[1].map((o) => (
                              <ChoiceTile
                                key={o}
                                name="choice"
                                value={o}
                                type="checkbox"
                                checked={answers.q9.picked.includes(o)}
                                onToggle={() =>
                                  setAnswers({
                                    ...answers,
                                    q9: { ...answers.q9, picked: toggleList(answers.q9.picked, o) },
                                  })
                                }
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="apply-choices compact">
                        {(item.standalone || []).map((o) => (
                          <ChoiceTile
                            key={o}
                            name="choice"
                            value={o}
                            type="checkbox"
                            checked={answers.q9.picked.includes(o)}
                            onToggle={() =>
                              setAnswers({
                                ...answers,
                                q9: { ...answers.q9, picked: toggleList(answers.q9.picked, o) },
                              })
                            }
                          />
                        ))}
                      </div>
                    </fieldset>
                    {answers.q9.picked.includes("Other") ? (
                      <div className="apply-reveal">
                        <div className="apply-field">
                          <label htmlFor="otherText">
                            Tell us more <span className="apply-optional">(optional)</span>
                          </label>
                          <input
                            type="text"
                            id="otherText"
                            maxLength={LIMITS.other}
                            autoComplete="off"
                            placeholder="Example: help with our menu or pricing"
                            value={answers.q9.other}
                            onChange={(e) => setAnswers({ ...answers, q9: { ...answers.q9, other: e.target.value } })}
                          />
                        </div>
                      </div>
                    ) : null}
                    {answers.q9.picked.includes("Social content that works") ? (
                      <SocialPanel prefix="q9social" social={social} setSocial={setSocial} collapseWhenCaptured />
                    ) : null}
                  </>
                ) : null}

                {item.type === "text" ? (
                  <div className="apply-field">
                    <div className="apply-starters" aria-label="Sentence starters">
                      {(STARTERS[index] || []).map((st) => (
                        <button key={st} type="button" onClick={() => applyStarter(st)}>
                          &ldquo;{st.trim()}...&rdquo;
                        </button>
                      ))}
                    </div>
                    <textarea
                      id="answerText"
                      aria-label={item.label}
                      maxLength={LIMITS.notes}
                      autoCapitalize="sentences"
                      placeholder={item.placeholder}
                      value={index === 9 ? answers.q10 : answers.q12}
                      onChange={(e) =>
                        setAnswers(
                          index === 9
                            ? { ...answers, q10: e.target.value }
                            : { ...answers, q12: e.target.value },
                        )
                      }
                    />
                  </div>
                ) : null}

                {item.type === "timing" ? (
                  <>
                    <fieldset className="apply-field">
                      <legend className="apply-field-label">
                        Start when? <span className="apply-optional">Pick one.</span>
                      </legend>
                      <div className="apply-choices compact">
                        {Q11_WHEN.map((o) => (
                          <ChoiceTile
                            key={o}
                            name="when"
                            value={o}
                            type="radio"
                            checked={answers.q11.when === o}
                            onToggle={() => setAnswers({ ...answers, q11: { ...answers.q11, when: o } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="apply-field">
                      <legend className="apply-field-label">
                        Who can say yes to Discovery? <span className="apply-optional">Pick one.</span>
                      </legend>
                      <div className="apply-choices compact">
                        {Q11_DECIDER.map((o) => (
                          <ChoiceTile
                            key={o}
                            name="decider"
                            value={o}
                            type="radio"
                            checked={answers.q11.decider === o}
                            onToggle={() => setAnswers({ ...answers, q11: { ...answers.q11, decider: o } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="apply-field">
                      <legend className="apply-field-label">
                        Is that in range? <span className="apply-optional">Pick one.</span>
                      </legend>
                      <div className="apply-choices compact three">
                        {Q11_BUDGET.map((o) => (
                          <ChoiceTile
                            key={o}
                            name="budget"
                            value={o}
                            type="radio"
                            checked={answers.q11.budget === o}
                            onToggle={() => setAnswers({ ...answers, q11: { ...answers.q11, budget: o } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <div className="apply-field">
                      <label htmlFor="timingDeadline">
                        Deadline or event <span className="apply-optional">(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="timingDeadline"
                        maxLength={LIMITS.address}
                        autoComplete="off"
                        placeholder="Launch, event, season, or none"
                        value={answers.q11.deadline}
                        onChange={(e) => setAnswers({ ...answers, q11: { ...answers.q11, deadline: e.target.value } })}
                      />
                    </div>
                    <fieldset className="apply-field">
                      <legend className="apply-field-label">
                        Domain, site, brand, and photo access <span className="apply-optional">(optional)</span>
                      </legend>
                      <div className="apply-choices compact four">
                        {Q11_ACCESS.map((o) => (
                          <ChoiceTile
                            key={o}
                            name="access"
                            value={o}
                            type="radio"
                            checked={answers.q11.access === o}
                            onToggle={() => setAnswers({ ...answers, q11: { ...answers.q11, access: o } })}
                          />
                        ))}
                      </div>
                    </fieldset>
                  </>
                ) : null}
              </div>

              <div className="apply-nav-row">
                {questionError ? (
                  <p className="apply-nav-error" role="alert">{questionError}</p>
                ) : null}
                <button type="button" className="apply-btn" onClick={handleBackFromQuestion}>
                  <span className="apply-back-arrow" aria-hidden="true">
                    &larr;
                  </span>{" "}
                  Back
                </button>
                <button type="button" className="apply-btn primary" onClick={handleNext} disabled={!stepReady}>
                  {returnToReview ? "Save to summary" : "Continue"}
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {screen === "contact" ? (
          <section className="apply-screen apply-narrow apply-contact-screen" aria-labelledby="apply-contact-h">
            <ProgressHeader label="Contact" currentStep={QUESTIONS.length} mode="contact" />
            <h2 id="apply-contact-h" ref={headingRef} tabIndex={-1} className="apply-page-h">
              Where should Marco reply?
            </h2>
            <form onSubmit={handleContactSubmit} noValidate>
              <div className="apply-answer">
                <div className="apply-pair-grid">
                  <div className={`apply-field${contactFieldErrors.cName ? " is-invalid" : ""}`}>
                    <label htmlFor="cName">Your name</label>
                    <input
                      type="text"
                      id="cName"
                      autoComplete="name"
                      autoCapitalize="words"
                      maxLength={LIMITS.name}
                      required
                      value={contact.name}
                      aria-invalid={Boolean(contactFieldErrors.cName)}
                      aria-describedby={contactFieldErrors.cName ? "cName-error" : undefined}
                      onChange={(e) => {
                        setContact({ ...contact, name: e.target.value });
                        setContactFieldErrors((p) => ({ ...p, cName: "" }));
                      }}
                    />
                    <FieldError id="cName" msg={contactFieldErrors.cName} />
                  </div>
                  <div className="apply-field">
                    <label htmlFor="cBusiness">
                      Business name <span className="apply-optional">(optional)</span>
                    </label>
                    <input
                      type="text"
                      id="cBusiness"
                      autoComplete="organization"
                      autoCapitalize="words"
                      maxLength={LIMITS.business}
                      value={contact.business}
                      onChange={(e) => setContact({ ...contact, business: e.target.value })}
                    />
                  </div>
                </div>
                <div className={`apply-field${contactFieldErrors.cEmail ? " is-invalid" : ""}`}>
                  <label htmlFor="cEmail">Email</label>
                  <input
                    type="email"
                    id="cEmail"
                    autoComplete="email"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={LIMITS.email}
                    required
                    value={contact.email}
                    aria-invalid={Boolean(contactFieldErrors.cEmail)}
                    aria-describedby={contactFieldErrors.cEmail ? "cEmail-error" : undefined}
                    onChange={(e) => {
                      setContact({ ...contact, email: e.target.value });
                      setContactFieldErrors((p) => ({ ...p, cEmail: "" }));
                    }}
                  />
                  <FieldError id="cEmail" msg={contactFieldErrors.cEmail} />
                </div>
                <div className={`apply-field${contactFieldErrors.cPhone ? " is-invalid" : ""}`}>
                  <label htmlFor="cPhone">Phone</label>
                  <input
                    type="tel"
                    id="cPhone"
                    autoComplete="tel"
                    inputMode="tel"
                    pattern="[0-9+\-().\s]*"
                    enterKeyHint="done"
                    maxLength={LIMITS.phone}
                    required
                    value={contact.phone}
                    aria-invalid={Boolean(contactFieldErrors.cPhone)}
                    aria-describedby={contactFieldErrors.cPhone ? "cPhone-error" : undefined}
                    onChange={(e) => {
                      setContact({ ...contact, phone: e.target.value.replace(/[^0-9+\-().\s]/g, "") });
                      setContactFieldErrors((p) => ({ ...p, cPhone: "" }));
                    }}
                  />
                  <FieldError id="cPhone" msg={contactFieldErrors.cPhone} />
                </div>
                <fieldset className="apply-field">
                  <legend className="apply-field-label">
                    Preferred contact <span className="apply-optional">Pick one.</span>
                  </legend>
                  <div className="apply-choices">
                    {PREFERRED_CONTACT_OPTIONS.map((o) => (
                      <ChoiceTile
                        key={o}
                        name="preferred"
                        value={o}
                        type="radio"
                        checked={contact.preferred === o}
                        onToggle={() => setContact({ ...contact, preferred: o })}
                      />
                    ))}
                  </div>
                  {contact.preferred === "Other" ? (
                    <div className="apply-reveal">
                      <div className="apply-field">
                        <label htmlFor="cPreferredOther">How should Marco reach you?</label>
                        <input
                          type="text"
                          id="cPreferredOther"
                          maxLength={LIMITS.shortText}
                          placeholder="Example: WhatsApp or Instagram DM"
                          value={contact.preferredOther}
                          onChange={(e) => setContact({ ...contact, preferredOther: e.target.value })}
                        />
                      </div>
                    </div>
                  ) : null}
                </fieldset>
                <div className="apply-hp" aria-hidden="true">
                  <label htmlFor="website_hp">Leave this field empty</label>
                  <input
                    type="text"
                    id="website_hp"
                    name="website_hp"
                    tabIndex={-1}
                    autoComplete="off"
                    value={hp}
                    onChange={(e) => setHp(e.target.value)}
                  />
                </div>
                <p className="apply-purpose">
                  Only to review fit and reply. Never sold. Read our <Link href="/privacy/">Privacy note</Link> and{" "}
                  <Link href="/terms/">Terms</Link>.
                </p>
                <div className={`apply-consent-wrap${contactFieldErrors.consentBox ? " is-invalid" : ""}`}>
                <label className="apply-check-row" htmlFor="consentBox">
                  <input
                    type="checkbox"
                    id="consentBox"
                    checked={contact.consent}
                    aria-invalid={Boolean(contactFieldErrors.consentBox)}
                    aria-describedby={contactFieldErrors.consentBox ? "consentBox-error" : undefined}
                    onChange={(e) => {
                      setContact({ ...contact, consent: e.target.checked });
                      setContactFieldErrors((p) => ({ ...p, consentBox: "" }));
                    }}
                  />
                  <span className="apply-check-box" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  <span>Marco may review my application and reply.</span>
                </label>
                <FieldError id="consentBox" msg={contactFieldErrors.consentBox} />
                </div>
              </div>

              {contactError ? (
                <p className="apply-error-msg" role="alert">
                  {contactError}
                </p>
              ) : null}

              <div className="apply-nav-row">
                <button
                  type="button"
                  className="apply-btn"
                  onClick={() => {
                    setContactError("");
                    if (returnToReview) {
                      setReturnToReview(false);
                      setScreen("review");
                    } else {
                      setIndex(QUESTIONS.length - 1);
                      setScreen("question");
                    }
                  }}
                >
                  <span className="apply-back-arrow" aria-hidden="true">
                    &larr;
                  </span>{" "}
                  Back
                </button>
                <button type="submit" className="apply-btn primary" disabled={!contactReady}>
                  {returnToReview ? "Save to summary" : "Review answers"}
                </button>
              </div>
            </form>
          </section>
        ) : null}

        {screen === "review" ? (
          <section className="apply-screen apply-narrow apply-review-screen" aria-labelledby="apply-review-h">
            <ProgressHeader label="Summary" currentStep={QUESTIONS.length} mode="review" />
            <h2 id="apply-review-h" ref={headingRef} tabIndex={-1} className="apply-page-h">
              Check your answers
            </h2>
            {unansweredCount ? (
              <p className="apply-lede">Some answers are still open. Edit any of them.</p>
            ) : null}

            <section className="apply-summary" aria-labelledby="apply-summary-h">
              <div className="apply-brand compact">
                <img src="/apply/serrano-signal-mark.svg" alt="Serrano Signal logo" width={92} height={46} />
                <div>
                  <p className="apply-brand-name">
                    Serrano <span>Signal</span>
                  </p>
                  <p className="apply-brand-sub">Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow.</p>
                </div>
              </div>
              <h3 id="apply-summary-h" style={{ marginTop: 20 }}>
                Application summary
              </h3>
              <p className="apply-summary-note">
                Founding Client Discovery $400 / standard $600. No charge without written confirmation. Answers go to{" "}
                <a href="mailto:hello@serranosignal.com">hello@serranosignal.com</a>.
              </p>

              {PARTS.map((partName, m) => (
                <div key={partName} className="apply-review-group">
                  <h3>{partName}</h3>
                  {QUESTIONS.map((q, i) => {
                    if (q.m !== m) return null;
                    return (
                      <div key={q.short}>
                        <div className="apply-review-item">
                          <div>
                            <p className="rq">{q.short}</p>
                            <p className="ra">{answerSummary(i, answers)}</p>
                          </div>
                          <button
                            type="button"
                            className="apply-text-btn edit"
                            aria-label={`Edit: ${q.short}`}
                            onClick={() => {
                              setIndex(i);
                              setReturnToReview(true);
                              setQuestionError("");
                              setScreen("question");
                            }}
                          >
                            Edit
                          </button>
                        </div>
                        {i === 1 ? (
                          <div className="apply-review-item">
                            <div>
                              <p className="rq">Social profile</p>
                              <p className="ra">
                                {hasSocialData(social) ? socialSummaryText(social) : "None shared"}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="apply-text-btn edit"
                              aria-label="Edit: Social profile"
                              onClick={() => {
                                setIndex(1);
                                setReturnToReview(true);
                                setQuestionError("");
                                setScreen("question");
                              }}
                            >
                              Edit
                            </button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}

              <div className="apply-review-group">
                <h3>Contact</h3>
                <div className="apply-review-item">
                  <div>
                    <p className="rq">Reply to</p>
                    <p className="ra">
                      {[
                        contact.name
                          ? `${contact.name}${contact.business ? ` at ${contact.business}` : ""}`
                          : contact.business,
                        contact.email,
                        contact.phone,
                        contact.name || contact.email
                          ? `Preferred: ${contact.preferred}${
                              contact.preferred === "Other" && contact.preferredOther
                                ? ` (${contact.preferredOther})`
                                : ""
                            }`
                          : "",
                      ]
                        .filter(Boolean)
                        .join("\n") || "Not answered yet"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="apply-text-btn edit"
                    aria-label="Edit: Reply to"
                    onClick={() => {
                      setReturnToReview(true);
                      setContactError("");
                      setScreen("contact");
                    }}
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="apply-summary-foot">
                <div className="apply-summary-item">
                  <p className="sl">At a glance</p>
                  <p className="sv">{flags.length ? flags.join(" · ") : "No obvious blockers."}</p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">Help matched</p>
                  <p className="sv">{capGroups.length ? capGroups.join(" · ") : "Not named yet"}</p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">Still open</p>
                  <p className="sv">
                    {summaryMissing.length ? summaryMissing.join(" · ") : "Nothing obvious missing."}
                  </p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">What happens next</p>
                  <p className="sv">{nextStepNote}</p>
                </div>
              </div>
            </section>

            <div className="apply-submit-row">
              <button
                type="button"
                id="submitBtn"
                className={`apply-btn primary success-btn${
                  submitState === "loading" ? " is-loading" : submitState === "success" ? " is-success" : ""
                }`}
                disabled={submitState === "loading" || submitState === "success" || submitCooldown}
                aria-busy={submitState === "loading"}
                aria-describedby="submitStatus"
                onClick={handleSubmitApplication}
              >
                <span className="btn-label">Submit application</span>
                <span className="spinner" aria-hidden="true" />
                <svg className="success-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5 12.5 L10 17.5 L19 7" />
                </svg>
              </button>
              <span
                id="submitStatus"
                role="status"
                aria-live="polite"
                className={`apply-submit-status${submitState === "error" ? " error" : ""}`}
              >
                {submitStatus}
              </span>
            </div>

            {submitState === "error" ? (
              <div className="apply-error-box" role="alert">
                <p>
                  {submitErrorCode === "delivery_not_configured"
                    ? "Direct submission is temporarily unavailable. You can email your answers directly to Marco below."
                    : "Your answers are still saved on this page. Try again above, or send them by email below."}
                </p>
                <a href={buildDraftMailto()}>Email my answers to hello@serranosignal.com</a>
              </div>
            ) : null}

            <div className="apply-nav-row">
              <button
                type="button"
                className="apply-btn"
                onClick={() => {
                  setReturnToReview(false);
                  setScreen("contact");
                }}
              >
                <span className="apply-back-arrow" aria-hidden="true">
                  &larr;
                </span>{" "}
                Back
              </button>
            </div>
          </section>
        ) : null}

        {screen === "done" ? (
          <section className="apply-screen apply-narrow apply-done-screen" aria-labelledby="apply-done-h">
            <h2 id="apply-done-h" ref={headingRef} tabIndex={-1} className="apply-page-h">
              Application received.
            </h2>
            <div className="apply-guide">
              <p>
                Marco has your answers{applicationId ? ` (ref ${applicationId})` : ""} and will review them at
                hello@serranosignal.com.
              </p>
            </div>

            <section className="apply-summary" aria-labelledby="apply-done-recap-h">
              <h3 id="apply-done-recap-h">Your recap</h3>
              <div className="apply-summary-grid">
                <div className="apply-summary-item">
                  <p className="sl">Business</p>
                  <p className="sv">{contact.business || contact.name}</p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">Help wanted</p>
                  <p className="sv">{shortText(answerSummary(8, answers), 160)}</p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">Social</p>
                  <p className="sv">{hasSocialData(social) ? socialSummaryText(social) : "None shared"}</p>
                </div>
                <div className="apply-summary-item">
                  <p className="sl">Reply via</p>
                  <p className="sv">
                    {contact.preferred}
                    {contact.preferred === "Other" && contact.preferredOther
                      ? ` (${contact.preferredOther})`
                      : ""}{" "}
                    · {contact.preferred === "Text" || contact.preferred === "Phone call" ? contact.phone : contact.email}
                  </p>
                </div>
              </div>
            </section>

            <div className="apply-next-steps">
              <div className="apply-next-step">
                <span className="num">1</span>
                <p>
                  <b>Marco reviews your answers</b> at hello@serranosignal.com: fit, missing info, and where we can help.
                </p>
              </div>
              <div className="apply-next-step">
                <span className="num">2</span>
                <p>
                  <b>You get an honest reply about fit,</b> including if we are not the right match.
                </p>
              </div>
              <div className="apply-next-step">
                <span className="num">3</span>
                <p>
                  <b>If it fits and the budget works, Discovery first.</b> No charge without written confirmation.
                </p>
              </div>
            </div>

            <div className="apply-nav-row">
              <button type="button" className="apply-btn" onClick={() => setScreen("review")}>
                <span className="apply-back-arrow" aria-hidden="true">
                  &larr;
                </span>{" "}
                Back to answers
              </button>
              <button type="button" className="apply-btn" onClick={restartAll}>
                Start over
              </button>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}

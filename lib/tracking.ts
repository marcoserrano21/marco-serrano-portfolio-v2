// Single analytics module: GA4 + optional GoatCounter, consent-gated.
// The Google tag loads only after the visitor accepts analytics in
// components/ConsentBanner.tsx. Decline, Do Not Track, or Global Privacy
// Control means the tag never loads and events are dropped, not queued.
// Never pass personal data in props: no names, emails, form contents, or
// raw Gon question text. Topics, slugs, and labels only.

export const GA_MEASUREMENT_ID = "G-L2WZXY7VXB";

const SAFE_EVENT = /^[a-z0-9][a-z0-9/_-]*$/i;

export const ANALYTICS_CONSENT_KEY = "serrano-analytics-consent";

// Escape dismisses the banner for this browser session only. It must
// never persist a decline: a stray Escape (closing a window or Gon)
// is not a consent decision.
export const ANALYTICS_DISMISSED_KEY = "serrano-analytics-dismissed";

// Fired by the /privacy/ "Change analytics choice" control after it
// clears the stored choice, so the banner re-shows immediately.
export const ANALYTICS_CONSENT_RESET_EVENT = "serrano:consent-reset";

export type AnalyticsConsent = "accepted" | "declined" | null;

export function readAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

export function storeAnalyticsConsent(value: Exclude<AnalyticsConsent, null>) {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
  } catch {
    // Consent still applies for this page load if storage is unavailable.
  }
}

export function clearAnalyticsConsent() {
  try {
    window.localStorage.removeItem(ANALYTICS_CONSENT_KEY);
  } catch {
    // Storage unavailable: nothing stored to clear.
  }
  try {
    window.sessionStorage.removeItem(ANALYTICS_DISMISSED_KEY);
  } catch {
    // Session dismissal simply stays for this tab.
  }
}

export function dismissAnalyticsBannerForSession() {
  try {
    window.sessionStorage.setItem(ANALYTICS_DISMISSED_KEY, "1");
  } catch {
    // Dismissal still applies for this page load.
  }
}

export function analyticsBannerDismissedForSession(): boolean {
  try {
    return window.sessionStorage.getItem(ANALYTICS_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readAnalyticsConsent() === "accepted" && !privacyBlocked();
}

let googleTagLoaded = false;

// Loads gtag.js exactly once, and only with consent. send_page_view is
// off because components/Analytics.tsx sends page_view per route; the
// consent banner sends the first one right after acceptance.
export function loadGoogleTag() {
  if (typeof window === "undefined" || googleTagLoaded || !hasAnalyticsConsent()) return;
  googleTagLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
  // Optional GoatCounter rides the same consent gate, never the layout.
  const goatCode = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE;
  if (goatCode) {
    const goat = document.createElement("script");
    goat.async = true;
    goat.dataset.goatcounter = `https://${goatCode}.goatcounter.com/count`;
    goat.src = "https://gc.zgo.at/count.js";
    document.head.appendChild(goat);
  }
}

export function privacyBlocked(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.doNotTrack === "1" || Boolean(navigator.globalPrivacyControl);
}

function safeProps(props?: Record<string, string | number>): Record<string, string | number> | undefined {
  if (!props) return undefined;
  const clean: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "number") {
      if (!Number.isFinite(value)) continue;
      clean[key] = value;
      continue;
    }
    if (typeof value !== "string") continue;
    if (value.includes("@") || value.length > 80) continue;
    clean[key] = value;
  }
  return Object.keys(clean).length ? clean : undefined;
}

export function track(event: string, props?: Record<string, string | number>) {
  // No consent, no event. Dropped outright, never queued for later.
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  if (!SAFE_EVENT.test(event)) return;
  const clean = safeProps(props);
  try {
    window.gtag?.("event", event, clean ?? {});
  } catch {
    // Analytics must never break the page.
  }
  try {
    window.goatcounter?.count({
      path: `/event/${event}`,
      title: clean ? JSON.stringify(clean) : event,
      event: true,
    });
  } catch {
    // Analytics must never break the page.
  }
}

export function trackPageView(path: string) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  try {
    window.gtag?.("event", "page_view", {
      page_path: safePage(path),
      page_location: `${window.location.origin}${safePage(path)}`,
      page_title: document.title,
    });
  } catch {
    // Analytics must never break the page.
  }
}

// P0 key-event funnel (Dec 29, 2026). Every helper rides track(), so the
// consent gate above applies unchanged: no consent / DNT / GPC = dropped,
// never queued. No PII ever: step numbers, button labels, page paths, and
// Gon topics only. Never names, emails, answers, or typed question text.
// GA4 admin step (cannot be done from code): see docs/GA4-KEY-EVENTS.md.
export const KEY_EVENTS = ["generate_lead", "apply_complete", "calendly_click"] as const;
export const FUNNEL_EVENTS = [
  "apply_start",
  "apply_step",
  "apply_complete",
  "generate_lead",
  "calendly_click",
  "cta_click",
  "gon_question",
] as const;

function safeLabel(label: string): string {
  const clean = label.trim().replace(/\s+/g, " ").slice(0, 60);
  // A label containing an email-like string is not a button label; drop it.
  return clean.includes("@") ? "cta" : clean || "cta";
}

function safePage(page: string): string {
  // Path only: query strings can carry typed text or tokens.
  const path = page.split(/[?#]/)[0];
  return path.startsWith("/") ? path.slice(0, 80) : "/";
}

export function trackApplyStart() {
  track("apply_start");
}

export function trackApplyStep(step: number) {
  if (!Number.isInteger(step) || step < 1) return;
  track("apply_step", { step });
}

// Fires once, only after the server accepts the application. generate_lead
// is GA4's recommended lead event; apply_complete is the readable twin.
export function trackApplyComplete() {
  track("apply_complete");
  track("generate_lead");
}

export function trackCalendlyClick(label: string, page: string) {
  track("calendly_click", { label: safeLabel(label), page: safePage(page) });
}

export function trackCtaClick(label: string, page: string) {
  track("cta_click", { label: safeLabel(label), page: safePage(page) });
}

export function trackGonQuestion(topic: string) {
  track("gon_question", { topic: safeLabel(topic) });
}

declare global {
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
  interface Window {
    goatcounter?: { count: (data: object) => void };
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

// Single analytics module: GA4 + optional GoatCounter.
// Respects Do Not Track and Global Privacy Control: when either is set,
// the Google tag is never loaded (guard in app/layout.tsx) and no event
// is sent from here. Never pass personal data in props: no names, emails,
// form contents, or raw Gon question text. Topics, slugs, and labels only.

export const GA_MEASUREMENT_ID = "G-8X7WRBTH53";

const SAFE_EVENT = /^[a-z0-9][a-z0-9/_-]*$/i;

export function privacyBlocked(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.doNotTrack === "1" || Boolean(navigator.globalPrivacyControl);
}

function safeProps(props?: Record<string, string>): Record<string, string> | undefined {
  if (!props) return undefined;
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== "string") continue;
    if (value.includes("@") || value.length > 80) continue;
    clean[key] = value;
  }
  return Object.keys(clean).length ? clean : undefined;
}

export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined" || privacyBlocked()) return;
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
  if (typeof window === "undefined" || privacyBlocked()) return;
  try {
    window.gtag?.("event", "page_view", {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    });
  } catch {
    // Analytics must never break the page.
  }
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

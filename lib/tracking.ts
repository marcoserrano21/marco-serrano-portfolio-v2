// Privacy-respecting GoatCounter event wrapper.
// No-ops when analytics is not configured, when the browser sends
// Do Not Track or Global Privacy Control, or when the script has not
// loaded yet. Never pass personal data in props.

const SAFE_EVENT = /^[a-z0-9][a-z0-9/_-]*$/i;

export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  if (!SAFE_EVENT.test(event)) return;
  try {
    window.goatcounter?.count({
      path: `/event/${event}`,
      title: props ? JSON.stringify(props) : event,
      event: true,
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
  }
}

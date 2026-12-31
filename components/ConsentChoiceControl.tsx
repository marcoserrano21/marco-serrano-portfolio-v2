"use client";

import { useEffect, useState } from "react";
import {
  ANALYTICS_CONSENT_RESET_EVENT,
  clearAnalyticsConsent,
  loadGoogleTag,
  privacyBlocked,
  readAnalyticsConsent,
  storeAnalyticsConsent,
  trackPageView,
  type AnalyticsConsent,
} from "@/lib/tracking";
import { VISITOR_STORAGE_KEY } from "@/lib/personalization.mjs";

// "Change analytics choice" on /privacy/: clears the stored consent
// (and any session dismissal) and re-shows the banner so the visitor
// can accept or decline anew. Do Not Track / Global Privacy Control
// still wins: the tag never loads while that signal is on.
export function ConsentChoiceControl() {
  const [choice, setChoice] = useState<AnalyticsConsent>(null);
  const [blocked, setBlocked] = useState(false);
  const [reset, setReset] = useState(false);

  useEffect(() => {
    setChoice(readAnalyticsConsent());
    setBlocked(privacyBlocked());
  }, []);

  function changeChoice() {
    clearAnalyticsConsent();
    setChoice(null);
    setReset(true);
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_RESET_EVENT));
  }

  // Inline choices (Marco Dec 30): banner alone read as "nothing
  // happens" when it appeared off-screen. Accept/Decline render
  // right here, in view, and apply immediately.
  function pick(next: "accepted" | "declined") {
    storeAnalyticsConsent(next);
    setChoice(next);
    setReset(false);
    if (next === "accepted") {
      loadGoogleTag();
      trackPageView(window.location.pathname);
    } else {
      try { window.localStorage.removeItem(VISITOR_STORAGE_KEY); } catch {}
    }
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_RESET_EVENT));
  }

  const status = blocked
    ? "Your browser sends Do Not Track or Global Privacy Control, so analytics stays off and no banner shows. That signal always wins here."
    : reset
      ? "Choice cleared. Pick below to accept or decline anew."
      : choice === "accepted"
        ? "Analytics is currently accepted on this device."
        : choice === "declined"
          ? "Analytics is currently declined on this device."
          : "No analytics choice is stored on this device yet.";

  return (
    <div className="consent-choice">
      <p className="consent-choice-status" aria-live="polite">
        {status}
      </p>
      {reset && !blocked ? (
        <div className="consent-choice-actions">
          <button type="button" className="consent-choice-button" onClick={() => pick("accepted")}>
            Accept analytics
          </button>
          <button type="button" className="consent-choice-button is-decline" onClick={() => pick("declined")}>
            Decline
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="consent-choice-button"
          onClick={changeChoice}
          aria-label="Change analytics choice"
        >
          Change analytics choice
        </button>
      )}
    </div>
  );
}

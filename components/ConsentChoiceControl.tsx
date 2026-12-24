"use client";

import { useEffect, useState } from "react";
import {
  ANALYTICS_CONSENT_RESET_EVENT,
  clearAnalyticsConsent,
  privacyBlocked,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from "@/lib/tracking";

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

  const status = blocked
    ? "Your browser sends Do Not Track or Global Privacy Control, so analytics stays off and no banner shows. That signal always wins here."
    : reset
      ? "Choice cleared. Use the banner to accept or decline anew."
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
      <button
        type="button"
        className="consent-choice-button"
        onClick={changeChoice}
        aria-label="Change analytics choice"
      >
        Change analytics choice
      </button>
    </div>
  );
}

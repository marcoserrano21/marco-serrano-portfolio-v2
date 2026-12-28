"use client";

import { useEffect, useState } from "react";
import {
  ANALYTICS_CONSENT_RESET_EVENT,
  analyticsBannerDismissedForSession,
  dismissAnalyticsBannerForSession,
  loadGoogleTag,
  privacyBlocked,
  readAnalyticsConsent,
  storeAnalyticsConsent,
  trackPageView,
} from "@/lib/tracking";

// First-visit analytics consent. GA4 loads only after Accept; Decline,
// Do Not Track, or Global Privacy Control means it never loads.
// Escape dismisses for this session only and never stores a decline,
// so a stray Escape cannot trap a visitor.
// The banner is a fixed bottom overlay, so it cannot shift layout, and
// it never steals focus: the page stays usable underneath it.
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (privacyBlocked()) return;
    const consent = readAnalyticsConsent();
    if (consent === "accepted") {
      loadGoogleTag();
      trackPageView(window.location.pathname);
      return;
    }
    if (consent === null && !analyticsBannerDismissedForSession()) setVisible(true);
  }, []);

  // The /privacy/ "Change analytics choice" control clears the stored
  // choice and fires this event; re-show the banner so the visitor can
  // accept or decline anew. DNT/GPC still wins: no banner, no tag.
  useEffect(() => {
    const onReset = () => {
      if (privacyBlocked()) return;
      if (readAnalyticsConsent() === null) setVisible(true);
    };
    window.addEventListener(ANALYTICS_CONSENT_RESET_EVENT, onReset);
    return () =>
      window.removeEventListener(ANALYTICS_CONSENT_RESET_EVENT, onReset);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissForSession();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  function accept() {
    storeAnalyticsConsent("accepted");
    setVisible(false);
    loadGoogleTag();
    trackPageView(window.location.pathname);
  }

  function decline() {
    storeAnalyticsConsent("declined");
    setVisible(false);
  }

  // Session-only dismissal. Deliberately stores no consent decision.
  function dismissForSession() {
    dismissAnalyticsBannerForSession();
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="consent-banner"
      role="dialog"
      aria-label="Analytics consent"
      aria-describedby="consent-banner-note"
    >
      <div className="consent-banner-copy">
        <p id="consent-banner-note" className="consent-banner-note">
          Google Analytics only if you accept. No personal data in events, nothing sold.
        </p>
        <a className="consent-banner-privacy" href="/privacy/">
          Privacy note
        </a>
      </div>
      <div className="consent-banner-actions">
        <button type="button" className="consent-banner-decline" onClick={decline}>
          Decline
        </button>
        <button type="button" className="consent-banner-accept" onClick={accept}>
          Accept analytics
        </button>
      </div>
    </div>
  );
}

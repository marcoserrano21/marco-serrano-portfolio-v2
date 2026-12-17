"use client";

import { useEffect, useState } from "react";
import {
  loadGoogleTag,
  privacyBlocked,
  readAnalyticsConsent,
  storeAnalyticsConsent,
  trackPageView,
} from "@/lib/tracking";

// First-visit analytics consent. GA4 loads only after Accept; Decline,
// Escape, Do Not Track, or Global Privacy Control means it never loads.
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
    if (consent === null) setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") decline();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (!visible) return null;

  return (
    <div
      className="consent-banner"
      role="dialog"
      aria-label="Analytics consent"
      aria-describedby="consent-banner-note"
    >
      <p id="consent-banner-note" className="consent-banner-note">
        Serrano Signal uses Google Analytics 4 to count page views and actions like pricing views
        and brief submissions. No personal information goes in analytics events and nothing is
        sold. Decline and analytics never loads. <a href="/privacy/">Privacy note</a>
      </p>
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

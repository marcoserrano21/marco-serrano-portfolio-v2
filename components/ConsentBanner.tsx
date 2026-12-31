"use client";

import { useEffect, useRef, useState } from "react";
import { VISITOR_STORAGE_KEY } from "@/lib/personalization.mjs";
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
  const bannerRef = useRef<HTMLDivElement>(null);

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
      // /privacy/ renders inline Accept/Decline in view; a second
      // banner copy there read as nothing happening (Marco Dec 30).
      if (window.location.pathname.startsWith("/privacy")) { setVisible(false); return; }
      if (readAnalyticsConsent() === null) setVisible(true);
      else setVisible(false);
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
    // Declining also clears returning-visitor memory (P2): a no to
    // analytics is a no to being remembered on this device.
    try {
      window.localStorage.removeItem(VISITOR_STORAGE_KEY);
    } catch {
      /* storage unavailable: nothing stored to clear */
    }
    setVisible(false);
  }

  // Session-only dismissal. Deliberately stores no consent decision.
  function dismissForSession() {
    dismissAnalyticsBannerForSession();
    setVisible(false);
  }

  // Reserve page space equal to the banner height so it never covers
  // CTAs, links, or controls underneath it.
  useEffect(() => {
    const root = document.documentElement;
    if (!visible || !bannerRef.current) {
      root.style.removeProperty("--consent-banner-height");
      delete root.dataset.consentBanner;
      return;
    }
    const el = bannerRef.current;
    const apply = () => {
      root.style.setProperty("--consent-banner-height", `${el.offsetHeight + 24}px`);
      root.dataset.consentBanner = "visible";
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--consent-banner-height");
      delete root.dataset.consentBanner;
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      className="consent-banner"
      role="dialog"
      aria-label="Analytics consent"
      aria-describedby="consent-banner-note"
    >
      <p id="consent-banner-note" className="consent-banner-note">
        Google Analytics only if you accept. No personal data.
      </p>
      <div className="consent-banner-actions">
        <a className="consent-banner-privacy" href="/privacy/">
          Privacy
        </a>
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

"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  privacyBlocked,
  track,
  trackCalendlyClick,
  trackCtaClick,
  trackPageView,
} from "@/lib/tracking";

const SOCIAL_HOSTS: Record<string, string> = {
  "linkedin.com": "linkedin",
  "github.com": "github",
  "figma.com": "figma",
  "instagram.com": "instagram",
  "x.com": "x",
  "twitter.com": "x",
  "open.spotify.com": "spotify",
};

function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams?.toString();

  useEffect(() => {
    if (!pathname) return;
    // Pathname only: query strings can carry tokens or typed text and
    // must never reach analytics (privacy note promises no PII in events).
    void query;
    trackPageView(pathname);
    const work = pathname.match(/^\/work\/([^/]+)\/?$/);
    if (work) track("case_study_view", { project_slug: work[1] });
    if (/^\/resume\/?$/.test(pathname)) track("resume_view");
  }, [pathname, query]);

  return null;
}

// Delegated click tracking for links and stage buttons, so every surface
// (desktop stage, Gon, case studies, resume) reports the same events
// without wiring each anchor by hand. Labels and slugs only, never PII.
function ClickTracking() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (privacyBlocked()) return;
      const target = event.target as HTMLElement | null;
      const el = target?.closest?.("a, button") as HTMLElement | null;
      if (!el) return;
      const href = el instanceof HTMLAnchorElement ? el.href : "";
      const label = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60);

      const page = window.location.pathname;
      if (href.includes("calendly.com")) return trackCalendlyClick(label, page);
      // Primary conversion CTAs: offer-page fat pills, any /apply/ link,
      // or an explicit data-cta marker. Label + page path only, no PII.
      const isCta =
        el.hasAttribute("data-cta") ||
        el.classList.contains("op-btn") ||
        (href !== "" && new URL(href, window.location.origin).pathname === "/apply/");
      if (isCta) trackCtaClick(label, page);
      if (href.startsWith("mailto:")) return track("email_click");
      if (href) {
        try {
          const url = new URL(href);
          const network = Object.entries(SOCIAL_HOSTS).find(([host]) =>
            url.hostname.endsWith(host),
          )?.[1];
          if (network) return track("social_click", { network });
          const work = url.pathname.match(/^\/work\/([^/]+)\/?$/);
          if (url.origin === window.location.origin && work) {
            return track("project_click", { project_slug: work[1] });
          }
        } catch {
          // Non-URL hrefs fall through to label checks.
        }
      }
      if (el.closest('[aria-label="Serrano Signal founding offer"]')) {
        track("founding_offer_click", { label });
      }
      if (/^(start a brief|send a brief)$/i.test(label)) track("start_brief_click");
      if (/pricing/i.test(label)) track("pricing_view");
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}

export function Analytics() {
  return (
    <Suspense fallback={null}>
      <PageViews />
      <ClickTracking />
    </Suspense>
  );
}

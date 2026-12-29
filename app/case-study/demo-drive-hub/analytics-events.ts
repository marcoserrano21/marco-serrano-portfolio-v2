"use client";
// Drop-in: app/case-study/demo-drive-hub/analytics-events.ts
// Uses the portfolio's existing consent-gated track() from lib/tracking.ts.
// Events are dropped pre-consent and under DNT/GPC by that module.
// Enums only, no PII, no free text.
import { useEffect } from "react";
import { track } from "@/lib/tracking";

export function CaseStudyAnalytics() {
  useEffect(() => {
    track("case_study_view", { slug: "demo-drive-hub" });
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>("[data-analytics]");
      const name = target?.dataset.analytics;
      if (!name) return;
      if (name === "demo_launch_click") track("demo_launch_click", { from: "case_study" });
      else if (name === "cta_click") track("cta_click", { cta_id: "discovery" });
      else if (name === "lead_magnet_download")
        track("lead_magnet_download", { asset: "27-minute-leak-checklist" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

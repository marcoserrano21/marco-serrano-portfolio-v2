"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { initPalette } from "@/lib/theme";
import {
  VIEW_MODE_KEY,
  LOADER_RESTART_KEY,
  desktopViewportContent,
  MOBILE_VIEWPORT_CONTENT,
  resolveViewMode,
} from "@/lib/viewMode.mjs";
import { DesktopExperience } from "./DesktopExperience";

// Mobile chat shell (Gon, contact form, resume) loads only on small
// screens instead of riding in the desktop bundle, and vice versa the
// placeholder reserves the full shell so the swap cannot shift layout.
const Chat = dynamic(() => import("./Chat").then((m) => m.Chat), {
  loading: () => <div className="shell-placeholder" aria-hidden="true" />,
});

export function PortfolioShell() {
  const [isMobile, setIsMobile] = useState(false);
  const [desktopVersion, setDesktopVersion] = useState(false);

  useEffect(() => {
    initPalette();
    // Desktop version (Marco Dec 30): Everything -> Appearance ->
    // Desktop version on a phone. ?view=desktop|mobile wins and is
    // remembered for the tab; otherwise the tab's stored choice holds,
    // so returning home from a page/link stays in desktop version
    // until Mobile version is picked in the same spot.
    let mode: "desktop" | "mobile" = "mobile";
    try {
      mode = resolveViewMode(window.location.search, sessionStorage.getItem(VIEW_MODE_KEY));
      sessionStorage.setItem(VIEW_MODE_KEY, mode);
    } catch {
      mode = resolveViewMode(window.location.search, null);
    }
    const forced = mode === "desktop" && window.screen.width <= 767;
    setDesktopVersion(forced);
    if (forced) {
      // True desktop layout viewport, scaled to fit the phone and
      // pinch-zoomable: media queries, stage, dock, and windows all
      // lay out exactly as on a 1280px desktop.
      document.documentElement.dataset.viewMode = "desktop";
      let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "viewport";
        document.head.appendChild(meta);
      }
      meta.content = desktopViewportContent(window.screen.width);
    } else {
      delete document.documentElement.dataset.viewMode;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (meta && window.screen.width <= 767) meta.content = MOBILE_VIEWPORT_CONTENT;
    }
    const media = matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  if (isMobile && !desktopVersion) {
    return (
      <main className="mobile-message-shell" id="main">
        <Chat />
      </main>
    );
  }

  return (
    <>
      <DesktopExperience />
      {desktopVersion && (
        <button
          type="button"
          className="mobile-version-return"
          onClick={() => {
            try {
              sessionStorage.setItem(VIEW_MODE_KEY, "mobile");
              sessionStorage.setItem(LOADER_RESTART_KEY, "1");
            } catch {}
            const url = new URL(window.location.href);
            url.pathname = "/";
            url.searchParams.set("view", "mobile");
            window.location.assign(url.toString());
          }}
        >
          Mobile version
        </button>
      )}
    </>
  );
}

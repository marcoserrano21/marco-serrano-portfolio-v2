"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme";
import { track } from "@/lib/tracking";
import { BrandMark } from "./BrandMark";

// Marco rule Dec 28, 2026: no visible scrollbars on mobile, ever.
// A small animated swipe-down indicator with text replaces it and fades
// after the first scroll. The hairline at the top is reading progress,
// not a scrollbar.
export function BlogChrome() {
  const [theme, toggle] = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 48);
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Auto-hide so the hint never sits on copy: first scroll or 3s, whichever first.
    const timer = window.setTimeout(() => setScrolled(true), 3000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <div className="blog-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <header className="blog-topbar">
        <div className="blog-topbar-inner">
          <Link
            href="/"
            className="blog-brand-link"
            aria-label="Marco Serrano portfolio home"
          >
            <BrandMark size={22} />
            <span>Marco Serrano</span>
          </Link>
          <div className="blog-topbar-actions">
            <a href="/blog/rss.xml" className="blog-topbar-link">
              RSS
            </a>
            <button
              type="button"
              className="blog-theme-btn"
              onClick={() => {
                toggle();
                track("theme_changed");
                track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
              }}
            >
              {theme === "ios" ? "Dark" : "Light"}
            </button>
          </div>
        </div>
      </header>
      <div
        className={`blog-swipe${scrolled ? " blog-swipe-hidden" : ""}`}
        aria-hidden="true"
      >
        <span className="blog-swipe-chevron" />
        <span>Swipe down to read</span>
      </div>
    </>
  );
}

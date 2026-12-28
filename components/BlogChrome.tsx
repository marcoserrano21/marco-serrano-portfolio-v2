"use client";

import { useEffect, useState } from "react";

// Marco rule Dec 28, 2026: no visible scrollbars on mobile, ever.
// A small animated swipe-down indicator replaces it and fades after the
// first scroll. The lime hairline is reading progress, not a scrollbar.
export function BlogChrome() {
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
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="blog-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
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

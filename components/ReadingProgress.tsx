"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/tracking";

export function ReadingProgress({ slug }: { slug: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    track("case_study_view", { project_slug: slug });
    let sent = false;
    let frame = 0;

    const update = () => {
      frame = 0;
      const next = Math.min(100, (scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) * 100);
      setProgress(next);
      if (next >= 75 && !sent) {
        sent = true;
        track("case_study_75", { project_slug: slug });
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [slug]);

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-1">
      <div className="h-full w-full bg-[var(--outgoing)]" style={{ transform: `scaleX(${progress / 100})`, transformOrigin: "left" }} />
    </div>
  );
}

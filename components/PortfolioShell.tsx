"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { initPalette } from "@/lib/theme";
import { DesktopExperience } from "./DesktopExperience";

// Mobile chat shell (Gon, contact form, resume) loads only on small
// screens instead of riding in the desktop bundle, and vice versa the
// placeholder reserves the full shell so the swap cannot shift layout.
const Chat = dynamic(() => import("./Chat").then((m) => m.Chat), {
  loading: () => <div className="shell-placeholder" aria-hidden="true" />,
});

export function PortfolioShell() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    initPalette();
    const media = matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  if (isMobile) {
    return (
      <main className="mobile-message-shell" id="main">
        <Chat />
      </main>
    );
  }

  return <DesktopExperience />;
}

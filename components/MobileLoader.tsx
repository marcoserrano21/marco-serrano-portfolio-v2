"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LOADER_RESTART_KEY } from "@/lib/viewMode.mjs";

/**
 * Mobile-only loading intro (Marco, Dec 30 2026). Preview build.
 *
 * Choreography v4, redesigned per Marco Dec 30 2026 after the
 * stroke-to-fill M read skinny then jumped bold and the name felt
 * rugged. The M is final-weight filled geometry from the first
 * visible pixel, revealed by a rising mask; there is no stroke,
 * no crossfade, and no weight change. Type moves with transform
 * and opacity only; letter-spacing is static, never animated.
 * First visit 4.5s; returning compresses to 2.6s via --loader-total.
 *   beat 1  final-weight M rises through its mask. Nothing else.
 *   beat 2  MARCO SERRANO settles into its own reserved row.
 *   beat 3  the tagline settles into its own reserved row.
 *   beat 4  hold still, then the whole frame fades into the Gon chat,
 *           where Gon's animated face lives in the header from then on.
 * No studio eyebrow text, no signal rings, no letter stagger, and no
 * Gon peek inside the loader.
 *
 * Rules locked by Marco:
 * - Mobile only (<=767px). Desktop never renders it; CSS also hides it
 *   at >=768px as a second lock.
 * - First visit: locked for the full run, no skip control.
 * - Returning visit (localStorage flag): faster, Skip button (48px)
 *   plus tap-anywhere to skip. Refresh still plays it every load.
 * - No sound. Dark forest ground, cream text, sprout signal.
 * - Reduced motion: static poster, short fade, never traps.
 * - Failsafe: a JS hard timeout AND a CSS auto-dismiss animation both
 *   remove/hide it even if animation or React state stalls. If JS
 *   fails before mount, it never renders and the parsed page shows.
 * - Consent banner is held back (html[data-mobile-loader]) until the
 *   loader is gone, so it can never cover Skip or the Gon choices.
 */

export const LOADER_VISITED_KEY = "marco-loader-visited-v1";
export const LOADER_FIRST_MS = 4500;
export const LOADER_RETURNING_MS = 2600;
export const LOADER_DESKTOP_FIRST_MS = 2800;
export const LOADER_DESKTOP_RETURNING_MS = 1600;
export const LOADER_REDUCED_MS = 700;
export const LOADER_FAILSAFE_MS = 6500;
const FADE_MS = 450;

type Variant = "first" | "returning" | "reduced";
type Device = "mobile" | "desktop";


export function MobileLoader() {
  const [variant, setVariant] = useState<Variant | null>(null);
  const [device, setDevice] = useState<Device>("mobile");
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const dismiss = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    // Desktop exit sequence (Marco Dec 30): wave fades in first,
    // then bento cards, then Hide Stage button last. CSS keys off
    // html[data-intro]; timers advance the phases.
    if (window.matchMedia("(min-width: 768px)").matches) {
      const root = document.documentElement;
      root.dataset.intro = "wave";
      timersRef.current.push(window.setTimeout(() => { root.dataset.intro = "bento"; }, 550));
      timersRef.current.push(window.setTimeout(() => { root.dataset.intro = "toggle"; }, 1250));
      timersRef.current.push(window.setTimeout(() => { delete root.dataset.intro; }, 2100));
    }
    setLeaving(true);
    const t = window.setTimeout(() => {
      setVariant(null);
      delete document.documentElement.dataset.mobileLoader;
      document.documentElement.style.removeProperty("overflow");
    }, FADE_MS);
    timersRef.current.push(t);
  }, []);

  useEffect(() => {
    // Home only: the loader fades into the Gon chat, which is the
    // mobile home shell. Other routes are never gated.
    if (window.location.pathname !== "/") return;
    // Returning to Gon from any other page/link in the same tab lands
    // straight back in the retained conversation (Marco Dec 30): no
    // intro replay between the visitor and where they left off. A true
    // refresh (navigation type "reload") still replays it, per Marco.
    let restartLoader = false;
    try {
      // Mobile version button (Marco Dec 31): restart the loading
      // screen on arrival, conversation retained underneath. The
      // one-shot flag is consumed here so later page returns still
      // land straight back in the conversation with no replay.
      restartLoader = sessionStorage.getItem(LOADER_RESTART_KEY) === "1";
      if (restartLoader) sessionStorage.removeItem(LOADER_RESTART_KEY);
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const saved = JSON.parse(sessionStorage.getItem("gon-transcript-v1") || "null");
      if (!restartLoader && nav?.type !== "reload" && saved && Array.isArray(saved.turns) && saved.turns.length > 1) return;
    } catch {}
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    setDevice(isMobile ? "mobile" : "desktop");
    // Loader A clean (Marco Dec 30): M, name, tagline. No Gon.

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let visited = false;
    try {
      visited = window.localStorage.getItem(LOADER_VISITED_KEY) === "1";
      // Mark visited immediately: a refresh mid-intro is a returning
      // visit, so it gets the faster, skippable version. The intro
      // itself still plays on every load, refresh included.
      window.localStorage.setItem(LOADER_VISITED_KEY, "1");
    } catch {
      /* storage unavailable: treat as first visit, still time-boxed */
    }

    const next: Variant = reduced
      ? "reduced"
      : visited
        ? "returning"
        : "first";
    const total =
      next === "reduced"
        ? LOADER_REDUCED_MS
        : next === "returning"
          ? isMobile ? LOADER_RETURNING_MS : LOADER_DESKTOP_RETURNING_MS
          : isMobile ? LOADER_FIRST_MS : LOADER_DESKTOP_FIRST_MS;

    document.documentElement.dataset.mobileLoader = "active";
    document.documentElement.style.overflow = "hidden";
    setVariant(next);

    const timers = timersRef.current;
    // Normal exit: start the fade so it lands exactly on `total`.
    timers.push(window.setTimeout(dismiss, Math.max(0, total - FADE_MS)));
    // Hard failsafe, independent of the animation: even if a beat
    // stalls, the parsed page is never trapped behind the loader.
    timers.push(
      window.setTimeout(() => {
        doneRef.current = true;
        setVariant(null);
        delete document.documentElement.dataset.mobileLoader;
        document.documentElement.style.removeProperty("overflow");
      }, LOADER_FAILSAFE_MS),
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      delete document.documentElement.dataset.mobileLoader;
      document.documentElement.style.removeProperty("overflow");
    };
    // Runs once per load on purpose: refresh repeats the intro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!variant) return null;

  const skippable = variant === "returning";

  return (
    <div
      className={`mobile-loader${leaving ? " is-leaving" : ""}`}
      data-variant={variant}
      data-device={device}
      data-gon="clean"
      role="status"
      aria-label="Loading Marco Serrano"
      onClick={skippable ? dismiss : undefined}
    >
      <div className="mobile-loader-stage">
        <div className="mobile-loader-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" className="mobile-loader-m" fill="none">
            <path
              className="mobile-loader-m-fill"
              d="M6 25V7h4.6L16 15.8 21.4 7H26v18h-4.4V14.4l-4.1 6.8h-3l-4.1-6.8V25H6Z"
              fill="#D8F3A5"
            />
          </svg>
        </div>

        <div className="mobile-loader-words">
          <h2 className="mobile-loader-name" aria-hidden="true">
            MARCO SERRANO
          </h2>
          <p className="mobile-loader-tagline">
            Websites, marketing, and AI tools for people ready to grow.
          </p>
        </div>
      </div>

      {skippable ? (
        <button
          type="button"
          className="mobile-loader-skip"
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
        >
          Skip intro
        </button>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

export type Theme = "ios" | "dark";
export type Palette = "porcelain" | "midnight" | "bone" | "deep-forest" | "mono";

export const PALETTES: Palette[] = ["porcelain", "midnight", "bone", "deep-forest", "mono"];

const STORAGE_KEY = "marco-portfolio-v1";
const THEME_EVENT = "marco-theme-change";
// Deep Forest became the brand default Dec 29, 2026. Saves from before
// that (paletteVersion missing) may carry palette: null, written by the
// old light/dark toggle clearing the palette, or an old preview palette.
// Those legacy saves must not override the new default, so only palette
// choices saved at this version or later are honored.
const PALETTE_VERSION = 2;
export const DEFAULT_PALETTE: Palette = "deep-forest";

function isPalette(value: unknown): value is Palette {
  return value === "porcelain" || value === "midnight" || value === "bone" || value === "deep-forest" || value === "mono";
}

function readSaved(): Record<string, unknown> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function persist(patch: Record<string, unknown>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readSaved(), v: 1, ...patch }));
  } catch {
    /* ignore */
  }
}

export function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const current = document.documentElement.dataset.theme;
  if (current === "ios" || current === "dark") return current;
  const saved = readSaved();
  if (saved.theme === "ios" || saved.theme === "dark") return saved.theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "ios";
}

export function applyTheme(next: Theme) {
  if (typeof window === "undefined") return;
  document.documentElement.dataset.theme = next;
  persist({ theme: next });
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: next }));
}

/**
 * Token-only palettes. A palette only sets data-palette on <html>; every
 * color change lives in app/globals.css as CSS variable overrides, so
 * layout, type, and spacing never move. Deep Forest is the default;
 * passing null clears the palette back to the lime light/dark themes.
 * Explicit choices are stamped with PALETTE_VERSION so they survive,
 * while legacy pre-Deep-Forest saves are migrated to the default.
 */
export function applyPalette(next: Palette | null) {
  if (typeof window === "undefined") return;
  if (next) document.documentElement.dataset.palette = next;
  else delete document.documentElement.dataset.palette;
  persist({ palette: next, paletteVersion: PALETTE_VERSION });
}

export function readStoredPalette(): Palette | null {
  if (typeof window === "undefined") return null;
  const saved = readSaved();
  if (saved.paletteVersion === PALETTE_VERSION) {
    if (isPalette(saved.palette)) return saved.palette;
    if (saved.palette === null) return null;
  }
  // Legacy save (or none): Deep Forest default wins over any old
  // palette: null left behind by the pre-Deep-Forest toggle.
  return DEFAULT_PALETTE;
}

/**
 * Resolve the palette on load. ?theme=porcelain|midnight|bone|deep-forest|mono
 * wins and is persisted as an explicit choice. ?theme=lime|default shows
 * the old lime themes for that load only and is never persisted, so the
 * next plain visit is Deep Forest again. ?theme=light|ios|dark set the
 * base theme only and keep the palette. With no query param, an explicit
 * saved choice is restored, otherwise Deep Forest. Returns the active
 * palette, if any.
 */
export function initPalette(): Palette | null {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("theme")?.toLowerCase();
  if (isPalette(param)) {
    applyPalette(param);
    return param;
  }
  if (param === "lime" || param === "default" || param === "none") {
    delete document.documentElement.dataset.palette;
    return null;
  }
  if (param === "light" || param === "ios") applyTheme("ios");
  if (param === "dark") applyTheme("dark");
  const stored = readStoredPalette();
  if (stored) document.documentElement.dataset.palette = stored;
  else delete document.documentElement.dataset.palette;
  // One-time migration: stamp legacy saves so the Deep Forest default
  // is what future loads read, instead of the old palette: null.
  if (readSaved().paletteVersion !== PALETTE_VERSION) {
    persist({ palette: stored, paletteVersion: PALETTE_VERSION });
  }
  return stored;
}

export function toggleTheme(): Theme {
  const next: Theme = readStoredTheme() === "dark" ? "ios" : "dark";
  // Toggling light/dark only flips the base theme. It must never clear
  // the palette: that is what stranded returning visitors on lime.
  applyTheme(next);
  return next;
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    initPalette();
    const initial = readStoredTheme();
    document.documentElement.dataset.theme = initial;
    setTheme(initial);

    const onThemeEvent = (event: Event) => {
      const detail = (event as CustomEvent<Theme>).detail;
      if (detail === "ios" || detail === "dark") setTheme(detail);
      else setTheme(readStoredTheme());
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setTheme(readStoredTheme());
        const stored = readStoredPalette();
        if (stored) document.documentElement.dataset.palette = stored;
        else delete document.documentElement.dataset.palette;
      }
    };

    window.addEventListener(THEME_EVENT, onThemeEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, onThemeEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return [theme, () => toggleTheme()];
}

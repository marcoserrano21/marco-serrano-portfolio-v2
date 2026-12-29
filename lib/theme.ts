"use client";

import { useEffect, useState } from "react";

export type Theme = "ios" | "dark";
export type Palette = "porcelain" | "midnight" | "bone" | "deep-forest" | "mono";

export const PALETTES: Palette[] = ["porcelain", "midnight", "bone", "deep-forest", "mono"];

const STORAGE_KEY = "marco-portfolio-v1";
const THEME_EVENT = "marco-theme-change";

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
 * layout, type, and spacing never move. Passing null clears the palette
 * and returns to the default lime light/dark themes.
 */
export function applyPalette(next: Palette | null) {
  if (typeof window === "undefined") return;
  if (next) document.documentElement.dataset.palette = next;
  else delete document.documentElement.dataset.palette;
  persist({ palette: next });
}

export function readStoredPalette(): Palette | null {
  if (typeof window === "undefined") return null;
  const current = document.documentElement.dataset.palette;
  if (isPalette(current)) return current;
  const saved = readSaved();
  if (isPalette(saved.palette)) return saved.palette;
  return saved.palette === null ? null : "deep-forest";
}

/**
 * Resolve the palette on load. ?theme=porcelain|midnight|bone|deep-forest|mono wins and is
 * persisted; ?theme=light|dark|ios|lime|default clears any palette (and
 * light/dark also set the base theme). With no query param, the persisted
 * palette is restored. Returns the active palette, if any.
 */
export function initPalette(): Palette | null {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("theme")?.toLowerCase();
  if (isPalette(param)) {
    applyPalette(param);
    return param;
  }
  if (param === "light" || param === "ios") {
    applyPalette(null);
    applyTheme("ios");
    return null;
  }
  if (param === "dark") {
    applyPalette(null);
    applyTheme("dark");
    return null;
  }
  if (param === "lime" || param === "default" || param === "none") {
    applyPalette(null);
    return null;
  }
  const stored = readStoredPalette();
  if (stored) document.documentElement.dataset.palette = stored;
  else delete document.documentElement.dataset.palette;
  return stored;
}

export function toggleTheme(): Theme {
  const next: Theme = readStoredTheme() === "dark" ? "ios" : "dark";
  // Toggling light/dark is an explicit return to the lime themes.
  applyPalette(null);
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

// Desktop version on a phone (Marco Dec 30 2026): Everything ->
// Appearance -> Desktop version renders the true desktop stage/dock
// layout viewport (1280 CSS px, pinch-zoomable) instead of the mobile
// Gon shell. Mobile version in the same spot returns. Choice is
// same-tab session only; a fresh tab starts in the normal shell.
export const VIEW_MODE_KEY = "marco-view-mode";
// Marco Dec 31: pressing Mobile version restarts the loading screen
// on arrival, while the retained Gon conversation stays intact.
export const LOADER_RESTART_KEY = "marco-loader-restart-v1";
export const DESKTOP_VIEW_WIDTH = 1280;

export function resolveViewMode(search, stored) {
  const param = new URLSearchParams(search || "").get("view");
  if (param === "desktop" || param === "mobile") return param;
  return stored === "desktop" ? "desktop" : "mobile";
}

export function desktopViewportContent(screenWidth) {
  const width = Number(screenWidth) > 0 ? Number(screenWidth) : 390;
  const scale = Math.min(1, width / DESKTOP_VIEW_WIDTH);
  return `width=${DESKTOP_VIEW_WIDTH}, initial-scale=${scale.toFixed(4)}, minimum-scale=0.2, maximum-scale=5, user-scalable=yes`;
}

export const MOBILE_VIEWPORT_CONTENT = "width=device-width, initial-scale=1";

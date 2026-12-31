export const VIEW_MODE_KEY: string;
export const DESKTOP_VIEW_WIDTH: number;
export function resolveViewMode(search: string, stored: string | null): "desktop" | "mobile";
export function desktopViewportContent(screenWidth: number): string;
export const MOBILE_VIEWPORT_CONTENT: string;

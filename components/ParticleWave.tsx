"use client";

import { useEffect, useRef } from "react";

/**
 * Hide-stage backdrop: a slow particle wave inspired by Marco's reference
 * video (DNA borrowed, no asset copied). Colors come from the --wave-*
 * tokens in app/globals.css, one set per theme mode (light, dark, and the
 * porcelain/midnight/bone palettes), and update live if the theme changes
 * while the stage is hidden. Desktop only:
 * this mounts inside DesktopExperience, never in the Gon tablet/mobile shell.
 *
 * Performance contract:
 * - Mounts only while the stage is hidden; zero cost otherwise.
 * - DPR capped at 1.25, frame rate capped at 30fps.
 * - Point count scales with width and is hard-capped.
 * - Pauses when the tab is hidden or the canvas leaves the viewport.
 * - prefers-reduced-motion renders one static frame, no loop.
 * - No pointer events; purely decorative (aria-hidden).
 */
export function ParticleWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return; // CSS gradient fallback on the wrapper stays visible.

    // Theme-appropriate colors from CSS tokens; dark values are the
    // fallback if a token is ever missing.
    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      const triplet = (name: string, fallback: string) => {
        const value = styles.getPropertyValue(name).trim();
        return /^\d+ \d+ \d+$/.test(value) ? value.replaceAll(" ", ", ") : fallback;
      };
      const alphaScale = Number.parseFloat(styles.getPropertyValue("--wave-alpha"));
      return {
        bg: styles.getPropertyValue("--wave-bg").trim() || "#010409",
        particle: triplet("--wave-particle", "34, 197, 235"),
        crest: triplet("--wave-crest", "125, 249, 255"),
        alphaScale: Number.isFinite(alphaScale) && alphaScale > 0 ? alphaScale : 1,
      };
    };
    let palette = readPalette();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let running = false;
    let visible = true;
    let inView = true;
    let lastFrame = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const t = time * 0.00016;
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const cols = Math.min(168, Math.max(72, Math.floor(width / 8.5)));
      const rows = 46;
      const horizon = height * 0.44;

      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1); // 0 = far edge, 1 = near edge
        const spread = 0.25 + depth * 1.5;
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const x = (u - 0.5) * width * 1.35 + width / 2;
          const wave =
            Math.sin(u * 7.2 + t * 2.1 + depth * 2.6) * 0.62 +
            Math.sin(u * 3.1 - t * 1.3 + depth * 4.4) * 0.38;
          const y =
            horizon +
            (depth - 0.5) * height * 0.34 +
            wave * height * 0.125 * spread;
          const crest = Math.max(0, wave);
          const alpha = (0.14 + depth * 0.42 + crest * crest * 0.6) * palette.alphaScale;
          const size = 0.8 + depth * 1.3 + crest * 0.9;
          ctx.fillStyle =
            crest > 0.72
              ? `rgba(${palette.crest}, ${Math.min(0.95, alpha + 0.25)})`
              : `rgba(${palette.particle}, ${Math.min(0.85, alpha)})`;
          ctx.fillRect(x, y, size, size);
        }
      }
    };

    const loop = (time: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (time - lastFrame < 33) return; // 30fps budget
      lastFrame = time;
      draw(time);
    };

    const sync = () => {
      const shouldRun = visible && inView && !reduced.matches;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
      if (reduced.matches) draw(4200); // static poster frame
    };

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    const onReduced = () => sync();

    resize();
    draw(4200);
    sync();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) draw(4200);
    });
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0.01 },
    );
    intersection.observe(canvas);
    // Recolor live when theme/palette changes while the stage is hidden.
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      if (!running) draw(4200);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-palette"],
    });
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener?.("change", onReduced);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener?.("change", onReduced);
    };
  }, []);

  return (
    <div className="particle-wave" aria-hidden="true">
      <canvas ref={canvasRef} className="particle-wave-canvas" />
    </div>
  );
}

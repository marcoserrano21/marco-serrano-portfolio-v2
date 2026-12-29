"use client";

import { PointerEvent as ReactPointerEvent, ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { desktopCopy } from "@/content/conversation";

export type WindowRect = { x: number; y: number; w: number; h: number };

type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw" | "move";

type Props = {
  id: string;
  title: string;
  z: number;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  isFocused?: boolean;
  rect: WindowRect;
  className?: string;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (rect: WindowRect) => void;
  children: ReactNode;
};

const MENU = 56;
const DOCK = 104;
const MIN_W = 360;
const MIN_H = 300;

const edges: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

export function DesktopWindow({
  id,
  title,
  z,
  open,
  minimized,
  maximized,
  isFocused = false,
  rect,
  className = "",
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}: Props) {
  const visible = open && !minimized;
  // Phase drives the dock glide: entering (at dock) -> open -> leaving
  // (back to dock) -> closed. Children stay mounted after first open so
  // scroll, form, and chat state survive a dock close/reopen.
  const [mounted, setMounted] = useState(visible);
  const [phase, setPhase] = useState<"closed" | "entering" | "open" | "leaving">(
    visible ? "open" : "closed",
  );
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer = 0;
    if (visible) {
      setMounted(true);
      setPhase((prev) => (prev === "open" ? "open" : "entering"));
      // Hold the entering pose briefly so the browser paints it before
      // transitioning to open; otherwise instant-content windows snap.
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          timer = window.setTimeout(() => setPhase("open"), 50);
        });
      });
    } else {
      setPhase((prev) => (prev === "closed" ? "closed" : "leaving"));
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timer = window.setTimeout(() => setPhase("closed"), reduced ? 30 : 350);
    }
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [visible]);
  const nodeRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const wasVisibleRef = useRef(false);
  const firstRunRef = useRef(true);

  // Move focus into the window when it opens (or un-minimizes) and hand it
  // back to whatever opened it when it closes or minimizes. Only steals
  // focus when focus is outside the window, so dragging and in-window
  // clicks never fight the user.
  useEffect(() => {
    const visible = open && !minimized;
    // A window restored open from storage does not steal focus on load.
    if (firstRunRef.current) {
      firstRunRef.current = false;
      wasVisibleRef.current = visible;
      return;
    }
    if (visible && !wasVisibleRef.current) {
      const active = document.activeElement as HTMLElement | null;
      if (active && active !== document.body && !nodeRef.current?.contains(active)) {
        returnFocusRef.current = active;
      }
      const el = nodeRef.current;
      if (el && !el.contains(document.activeElement)) {
        const firstField = el.querySelector<HTMLElement>(
          'input:not([type="hidden"]), select, textarea',
        );
        (firstField ?? el).focus({ preventScroll: true });
      }
    }
    if (!visible && wasVisibleRef.current) {
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (target && document.contains(target)) target.focus({ preventScroll: true });
    }
    wasVisibleRef.current = visible;
  }, [open, minimized]);
  const live = useRef<WindowRect>(rect);
  const drag = useRef<{ edge: Edge; ox: number; oy: number; start: WindowRect } | null>(null);
  const frame = useRef(0);

  function desktopSize() {
    const parent = nodeRef.current?.closest(".desktop") as HTMLElement | null;
    if (!parent) return null;
    return { width: parent.clientWidth, height: parent.clientHeight };
  }

  function keepInside(next: WindowRect): WindowRect {
    const size = desktopSize();
    if (!size) return next;
    const maxW = Math.max(MIN_W, size.width);
    const maxH = Math.max(MIN_H, size.height - MENU - DOCK);
    const w = Math.min(Math.max(MIN_W, next.w), maxW);
    const h = Math.min(Math.max(MIN_H, next.h), maxH);
    const maxX = Math.max(0, size.width - w);
    const maxY = Math.max(MENU, size.height - DOCK - h);
    const x = Math.min(Math.max(0, next.x), maxX);
    const y = Math.min(Math.max(MENU, next.y), maxY);
    return { x, y, w, h };
  }

  function paint(next: WindowRect) {
    const el = nodeRef.current;
    if (!el || maximized) return;
    el.style.right = "auto";
    el.style.bottom = "auto";
    el.style.left = `${next.x}px`;
    el.style.top = `${next.y}px`;
    el.style.width = `${next.w}px`;
    el.style.height = `${next.h}px`;
  }

  useLayoutEffect(() => {
    const el = nodeRef.current;
    if (!el) return;
    if (maximized) {
      el.style.left = "0px";
      el.style.top = `${MENU}px`;
      el.style.right = "0px";
      el.style.bottom = `${DOCK}px`;
      el.style.width = "auto";
      el.style.height = "auto";
      return;
    }
    if (!drag.current) live.current = keepInside(rect);
    paint(live.current);
  });

  if (!mounted) return null;

  function resized(edge: Edge, start: WindowRect, dx: number, dy: number): WindowRect {
    let { x, y, w, h } = start;
    if (edge.includes("e")) w = Math.max(MIN_W, start.w + dx);
    if (edge.includes("s")) h = Math.max(MIN_H, start.h + dy);
    if (edge.includes("w")) {
      w = Math.max(MIN_W, start.w - dx);
      x = start.x + (start.w - w);
    }
    if (edge.includes("n")) {
      h = Math.max(MIN_H, start.h - dy);
      y = start.y + (start.h - h);
    }
    return keepInside({ x, y, w, h });
  }

  function begin(edge: Edge, event: ReactPointerEvent<HTMLElement>) {
    if (maximized) return;
    if (window.matchMedia("(min-width: 768px) and (max-width: 1024px)").matches) return;
    if (edge === "move" && (event.target as HTMLElement).closest("button")) return;
    event.preventDefault();
    event.stopPropagation();
    onFocus();
    const start = { ...live.current };
    drag.current = { edge, ox: event.clientX, oy: event.clientY, start };

    const move = (native: PointerEvent) => {
      const current = drag.current;
      if (!current) return;
      const dx = native.clientX - current.ox;
      const dy = native.clientY - current.oy;
      const next =
        current.edge === "move"
          ? keepInside({ ...current.start, x: current.start.x + dx, y: current.start.y + dy })
          : resized(current.edge, current.start, dx, dy);
      live.current = next;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => paint(next));
    };

    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      drag.current = null;
      cancelAnimationFrame(frame.current);
      onMove(live.current);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  const style = maximized
    ? { top: MENU, left: 0, right: 0, bottom: DOCK, width: "auto" as const, height: "auto" as const, zIndex: z }
    : { top: live.current.y, left: live.current.x, width: live.current.w, height: live.current.h, zIndex: z };

  return (
    <section
      ref={nodeRef}
      id={`window-${id}`}
      tabIndex={-1}
      className={`desk-window is-${phase} ${maximized ? "is-maximized" : "is-floating"} ${isFocused && phase === "open" ? "is-focused" : ""} ${className}`}
      aria-hidden={phase === "leaving" || phase === "closed" ? true : undefined}
      {...(phase === "leaving" || phase === "closed" ? ({ inert: true } as Record<string, unknown>) : {})}
      style={style}
      onMouseDown={onFocus}
      aria-label={title}
    >
      <div className="desk-window-inner">
        <div
          className="desk-window-titlebar"
          onDoubleClick={onToggleMaximize}
          onPointerDown={(event) => begin("move", event)}
        >
          <div className="window-controls">
            <button type="button" className="window-ctrl window-close" onClick={onClose} aria-label={`${desktopCopy.close}: ${title}`}>
              <span aria-hidden="true">×</span>
            </button>
            <button
              type="button"
              className="window-ctrl window-minimize"
              onClick={onMinimize}
              aria-label={`${desktopCopy.minimize}: ${title}`}
            >
              <span aria-hidden="true">−</span>
            </button>
            <button
              type="button"
              className="window-ctrl window-maximize"
              onClick={onToggleMaximize}
              aria-label={`${maximized ? desktopCopy.restore : desktopCopy.maximize}: ${title}`}
            >
              <span aria-hidden="true">{maximized ? "↙" : "+"}</span>
            </button>
          </div>
          <strong>{title}</strong>
          <span aria-hidden="true" />
        </div>
        <div className="desk-window-body">{children}</div>
      </div>
      {!maximized &&
        edges.map((edge) => (
          <div
            key={edge}
            aria-hidden="true"
            className={`desk-resize desk-resize-${edge}`}
            onPointerDown={(event) => begin(edge, event)}
          />
        ))}
    </section>
  );
}

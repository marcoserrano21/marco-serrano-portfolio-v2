"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { playlist } from "@/content/playlist";
import { desktopCopy, desktopNotes, socialLinks } from "@/content/conversation";
import * as offerModule from "@/content/offer";
import { getProject, projects, selectedProjectSlugs, type Project } from "@/content/projects";
import { useTheme } from "@/lib/theme";
import { VIEW_MODE_KEY, resolveViewMode } from "@/lib/viewMode.mjs";
import { track } from "@/lib/tracking";
import { BrandMark } from "./BrandMark";
import { ParticleWave } from "./ParticleWave";
import { DesktopWindow, type WindowRect } from "./DesktopWindow";
import { AppIcon, SocialIcon, type AppIconName } from "./Icons";

// Window contents load on first open, not with the stage: Gon chat (with
// its retrieval corpus), case studies, the brief form, and the resume
// stay out of the initial bundle until a window actually opens.
const windowLoading = () => <div className="window-placeholder" aria-hidden="true" />;
const Chat = dynamic(() => import("./Chat").then((m) => m.Chat), { loading: windowLoading });
const CaseStudyView = dynamic(() => import("./CaseStudyView").then((m) => m.CaseStudyView), {
  loading: windowLoading,
});
const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  loading: windowLoading,
});
const ResumeView = dynamic(() => import("./ResumeView").then((m) => m.ResumeView), {
  loading: windowLoading,
});

// Music player kept per Marco; lazy-loaded so it stays out of the home
// bundle. The placeholder reserves the pill's exact space in the menu
// bar so its arrival cannot shift the clock or buttons.
const MusicPlayer = dynamic(() => import("./MusicPlayer").then((m) => m.MusicPlayer), {
  ssr: false,
  loading: () => <span className="menubar-music-placeholder" aria-hidden="true" />,
});

function requestPlayTrack(index: number) {
  window.dispatchEvent(new CustomEvent("marco-music-select", { detail: { index } }));
}

type AppName = AppIconName;
type WindowApp = Exclude<AppName, "theme">;

type WinState = {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  z: number;
  rect: WindowRect;
};

const STORAGE_KEY = "marco-portfolio-v2";
const NUDGE_DISMISS_KEY = "marco-message-nudge-dismissed";

const windowSizes: Record<WindowApp, { w: number; h: number }> = {
  chat: { w: 430, h: 680 },
  work: { w: 820, h: 600 },
  about: { w: 760, h: 580 },
  contact: { w: 740, h: 540 },
  resume: { w: 760, h: 600 },
};

const flagshipProject = getProject("demo-drive-hub")!;
// Top four of the selected-work order; flagship Demo Drive Hub is the
// separate unnumbered tile, so this list numbers 01 to 04.
const moreShippedSlugs = selectedProjectSlugs.slice(0, 4);
const stageSubtitles: Record<string, string> = {
  "virtual-office": "Private app · sample-data demo",
  "spec-demos": "7 live concept demos",
  realcost: "Live app · wage stays on device",
  coursework: "Google Ads certified · coursework labeled",
  "locked-in": "Live app · works offline",
};

// Founding offer, single-sourced from content/offer.ts. Read defensively so
// either a `foundingOffer` or an `offer` export (or a default export) works;
// prices may be numbers (400) or strings ("$400"). Contract fields:
// foundingPrice, discoveryPrice, designPrice, launchPrice, foundingSpots,
// discoveryTimeline.
type OfferData = {
  foundingPrice?: string | number;
  discoveryPrice?: string | number;
  designPrice?: string | number;
  launchPrice?: string | number;
  foundingSpots?: string | number;
  discoveryTimeline?: string;
  email?: string;
  contactEmail?: string;
  studioEmail?: string;
  calendly?: string;
  calendlyUrl?: string;
  bookingUrl?: string;
};
const offerRecord = offerModule as unknown as Record<string, unknown>;
// Merge every shape content/offer.ts may export: `offer` (brand, email,
// calendlyUrl), `foundingOffer` (priceLabel, regularPriceLabel,
// timelineLabel), `founding` (spots, price), and `sprints` (Design and
// Launch prices). The flat contract fields (foundingPrice, discoveryPrice,
// designPrice, launchPrice, foundingSpots, discoveryTimeline) win when
// present, so this stays correct if the content shape is simplified later.
const offerMerged = {
  ...((offerRecord.offer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.founding as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.foundingOffer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.default as Record<string, unknown> | undefined) ?? {}),
} as Record<string, unknown>;
const sprintPrice = (id: string) =>
  (offerRecord.sprints as { id: string; priceLabel?: string; price?: number }[] | undefined)?.find(
    (sprint) => sprint.id === id,
  )?.priceLabel;
const foundingOffer: OfferData = {
  foundingPrice:
    (offerMerged.foundingPrice as string | number | undefined) ??
    (offerMerged.priceLabel as string | undefined) ??
    (offerMerged.price as number | undefined),
  discoveryPrice:
    (offerMerged.discoveryPrice as string | number | undefined) ??
    (offerMerged.regularPriceLabel as string | undefined) ??
    (offerMerged.regularPrice as number | undefined),
  designPrice: (offerMerged.designPrice as string | number | undefined) ?? sprintPrice("design"),
  launchPrice: (offerMerged.launchPrice as string | number | undefined) ?? sprintPrice("launch"),
  foundingSpots:
    (offerMerged.foundingSpots as string | number | undefined) ?? (offerMerged.spots as number | undefined),
  discoveryTimeline:
    (offerMerged.discoveryTimeline as string | undefined) ?? (offerMerged.timelineLabel as string | undefined),
  email: offerMerged.email as string | undefined,
  contactEmail: offerMerged.contactEmail as string | undefined,
  studioEmail: offerMerged.studioEmail as string | undefined,
  calendly: offerMerged.calendly as string | undefined,
  calendlyUrl: offerMerged.calendlyUrl as string | undefined,
  bookingUrl: offerMerged.bookingUrl as string | undefined,
};
function formatPrice(value: string | number | undefined, fallback: string): string {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "number") return `$${value.toLocaleString("en-US")}`;
  const trimmed = value.trim();
  return trimmed.startsWith("$") ? trimmed : `$${trimmed}`;
}
const offerCopy = {
  founding: formatPrice(foundingOffer.foundingPrice, "$400"),
  discovery: formatPrice(foundingOffer.discoveryPrice, "$600"),
  design: formatPrice(foundingOffer.designPrice, "$1,500"),
  launch: formatPrice(foundingOffer.launchPrice, "$900"),
  spots: foundingOffer.foundingSpots ?? 3,
  timeline: foundingOffer.discoveryTimeline ?? "7 to 10 days",
};

function isForcedDesktop(): boolean {
  try {
    return (
      window.screen.width <= 767 &&
      resolveViewMode(window.location.search, sessionStorage.getItem(VIEW_MODE_KEY)) === "desktop"
    );
  } catch {
    return false;
  }
}

function centeredRect(id: WindowApp, cascade = 0): WindowRect {
  const { w, h } = windowSizes[id];
  if (typeof window === "undefined") {
    return { x: 180 + cascade * 18, y: 72 + cascade * 14, w, h };
  }
  // Desktop version on a phone lays out in a 1280x800 desktop screen
  // (see globals.css), even though the phone's layout viewport is
  // taller. Windows center in that screen, never below it.
  const forcedDesktop = isForcedDesktop();
  const vw = forcedDesktop ? 1280 : window.innerWidth;
  const vh = forcedDesktop ? 800 : window.innerHeight;
  const cw = Math.min(w, vw - 40);
  const ch = Math.min(h, vh - 176);
  const x = id === "chat" ? Math.max(20, vw - cw - 24) : Math.max(20, Math.round((vw - cw) / 2) + cascade * 18);
  const y = Math.max(64, Math.round((vh - ch - 76) / 2) + cascade * 14);
  return { x, y, w: cw, h: ch };
}

function NotesApp({ activeId, onChange }: { activeId: string; onChange: (id: string) => void }) {
  const note = desktopNotes.find((item) => item.id === activeId) ?? desktopNotes[0];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onTabKeyDown(event: ReactKeyboardEvent, index: number) {
    const last = desktopNotes.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    onChange(desktopNotes[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="notes-app">
      <div className="notes-sidebar" role="tablist" aria-label={desktopCopy.notesLabel}>
        {desktopNotes.map((item, index) => (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`note-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={item.id === note.id}
            aria-controls="note-panel"
            tabIndex={item.id === note.id ? 0 : -1}
            className={`note-tab ${item.id === note.id ? "is-active" : ""}`}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <article className={`note-paper ${note.id === "ideas" || note.id === "now" ? "is-handwritten" : ""}`} role="tabpanel" id="note-panel" aria-labelledby={`note-tab-${note.id}`}>
        <div className="note-paper-inner">
          <div className="note-meta">
            <p className="note-date">{desktopCopy.notesLabel}</p>
            {note.readTime ? <span className="note-read-time tabular-nums">· {note.readTime}</span> : null}
          </div>
          <h2>{note.title}</h2>
          <div className="note-body">
            {note.blocks.map((block, idx) =>
              block.kind === "heading" ? (
                <h3 key={`${note.id}-h-${idx}`} className="note-subheading">
                  {block.text}
                </h3>
              ) : (
                <p key={`${note.id}-p-${idx}`}>{block.text}</p>
              ),
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

function ProjectsApp({ onOpen }: { onOpen: (slug: Project["slug"]) => void }) {
  return (
    <div className="projects-app">
      <header>
        <p>Selected work</p>
        <h2>{desktopCopy.projectsTitle}</h2>
        <span>{desktopCopy.projectsIntro}</span>
      </header>
      <div className="project-app-grid">
        {[...selectedProjectSlugs, "gon" as const]
          .map((slug) => getProject(slug))
          .filter((project): project is Project => Boolean(project))
          .map((project, index) => {
          const thumb = project.visuals?.[0] ?? project.demos?.[0]?.visual;
          return (
            <article key={project.slug} className="project-app-card">
              <div className="project-card-top">
                <span className="project-number tabular-nums">0{index + 1}</span>
                <div className="project-card-actions">
                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-live-pill"
                      aria-label={project.hrefLabel ? `${project.hrefLabel}: ${project.title}` : `Open live project: ${project.title}`}
                    >
                      {project.hrefLabel?.includes("GitHub")
                        ? `${project.title} code ↗`
                        : project.slug === "coursework"
                          ? "Coursework folder ↗"
                          : `${project.slug === "the-shape-of-ai-anxiety" ? "AI Anxiety" : project.title} live ↗`}
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onOpen(project.slug)}
                    className="project-arrow"
                    aria-label={`Read case study: ${project.title}`}
                  >
                    ›
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpen(project.slug)}
                className="project-card-body text-left"
              >
                {thumb ? (
                  <div className="project-card-thumb" style={{ aspectRatio: "16 / 10" }}>
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      width={thumb.width}
                      height={thumb.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ) : null}
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <p className="project-metric">{project.metric}</p>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function CaseStudyApp({
  slug,
  onBack,
  onContact,
}: {
  slug: Project["slug"];
  onBack: () => void;
  onContact: () => void;
}) {
  const project = getProject(slug)!;
  return (
    <div className="desktop-case-study">
      <CaseStudyView project={project} onBack={onBack} onContact={onContact} />
    </div>
  );
}

function ContactApp() {
  return (
    <div className="contact-app lime-contact">
      <div className="contact-app-inner">
        <div className="contact-intro">
          <p>Direct line</p>
          <h2>{desktopCopy.contactTitle}</h2>
          <p className="contact-intro-copy">{desktopCopy.contactIntro}</p>
          <p className="contact-apply-line">
            Starting a project? <a href="/apply/">Apply instead</a>
          </p>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}

type CommandEntry = {
  id: string;
  group: "Case Studies" | "Notes & Apps" | "On Rotation" | "Appearance";
  label: string;
  hint: string;
  run: () => void;
};

function CommandPalette({
  open,
  onClose,
  entries,
}: {
  open: boolean;
  onClose: () => void;
  entries: CommandEntry[];
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      // Hand focus back to the trigger, unless a command already moved it
      // into a window (then activeElement is not the body).
      if (target && document.contains(target) && document.activeElement === document.body) {
        target.focus({ preventScroll: true });
      }
      return;
    }
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body) returnFocusRef.current = active;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [entries, query]);

  const grouped = useMemo(() => {
    const map = new Map<CommandEntry["group"], CommandEntry[]>();
    filtered.forEach((item) => {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  return (
    <div className="cmd-backdrop" role="presentation" onClick={onClose}>
      <div
        className="cmd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cmd-input-row">
          <input
            ref={inputRef}
            type="text"
            maxLength={80}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Jump to a project, note, or theme..."
            aria-label="Search portfolio commands"
          />
          <button type="button" className="cmd-esc tabular-nums" onClick={onClose}>
            ESC
          </button>
        </div>
        <div className="cmd-list">
          {grouped.length === 0 ? (
            <p className="cmd-empty">
              No matching command. Try &ldquo;Demo Drive&rdquo;, &ldquo;About&rdquo;, or &ldquo;Resume&rdquo;.
            </p>
          ) : (
            grouped.map(([group, items]) => (
              <div key={group} className="cmd-group">
                <p className="cmd-group-label">{group}</p>
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="cmd-item"
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                  >
                    <span>{item.label}</span>
                    <small>{item.hint}</small>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function initialWindows(): Record<WindowApp, WinState> {
  return {
    // Marco Dec 30: Main Stage first, Gon does not pop up.
    chat: { open: false, minimized: false, maximized: false, z: 11, rect: centeredRect("chat", 0) },
    work: { open: false, minimized: false, maximized: false, z: 1, rect: centeredRect("work", 0) },
    about: { open: false, minimized: false, maximized: false, z: 1, rect: centeredRect("about", 0) },
    contact: { open: false, minimized: false, maximized: false, z: 1, rect: centeredRect("contact", 0) },
    resume: { open: false, minimized: false, maximized: false, z: 1, rect: centeredRect("resume", 0) },
  };
}

export function DesktopExperience() {
  const [theme, toggle] = useTheme();
  const [wins, setWins] = useState(initialWindows);
  const [hydrated, setHydrated] = useState(false);
  const [zTop, setZTop] = useState(10);
  const [selectedProject, setSelectedProject] = useState<Project["slug"] | null>(null);
  const [activeNote, setActiveNote] = useState<string>(desktopNotes[0].id);
  const [stageHidden, setStageHidden] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [time, setTime] = useState("");
  const [nudgeMinElapsed, setNudgeMinElapsed] = useState(false);
  const [nudgeEngaged, setNudgeEngaged] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [consentVisible, setConsentVisible] = useState(false);

  function dismissNudge() {
    setNudgeDismissed(true);
    try {
      sessionStorage.setItem(NUDGE_DISMISS_KEY, "1");
    } catch {}
  }

  function markEngaged() {
    setNudgeEngaged(true);
  }

  useEffect(() => {
    const updateTime = () =>
      setTime(new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date()));
    updateTime();
    const clock = window.setInterval(updateTime, 30000);
    try {
      if (sessionStorage.getItem(NUDGE_DISMISS_KEY) === "1") {
        setNudgeDismissed(true);
      }
    } catch {}
    const minTimer = window.setTimeout(() => setNudgeMinElapsed(true), 20_000);
    const engageTimer = window.setTimeout(() => setNudgeEngaged(true), 45_000);
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.windows) {
        setWins((prev) => {
          const next = { ...prev };
          (Object.keys(windowSizes) as WindowApp[]).forEach((id) => {
            const w = saved.windows[id];
            if (!w) return;
            // Main Stage first (Marco Dec 30): Gon and Message never
            // pop up on load, even if a prior visit left them open.
            const forceClosed = id === "contact" || id === "chat";
            next[id] = {
              ...prev[id],
              open: forceClosed ? false : !!w.open,
              minimized: forceClosed ? false : !!w.minimized,
              maximized: forceClosed ? false : !!w.maximized,
              // Forced desktop on a phone: saved rects from a real
              // desktop can sit outside the 1280x800 screen, recenter.
              rect: isForcedDesktop()
                ? centeredRect(id, 0)
                : w.rect
                  ? { ...centeredRect(id, 0), ...w.rect }
                  : centeredRect(id, 0),
              z: typeof w.z === "number" ? w.z : prev[id].z,
            };
          });
          return next;
        });
        const maxZ = Math.max(
          10,
          ...((Object.values(saved.windows) as { z?: number }[]).map((w) => w.z || 0)),
        );
        setZTop(maxZ);
      }
    } catch {}
    setHydrated(true);
    return () => {
      clearInterval(clock);
      clearTimeout(minTimer);
      clearTimeout(engageTimer);
    };
  }, []);

  useEffect(() => {
    const syncConsent = () => {
      setConsentVisible(
        document.documentElement.dataset.consentBanner === "visible" ||
          Boolean(document.querySelector(".consent-banner")),
      );
    };
    syncConsent();
    const observer = new MutationObserver(syncConsent);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-consent-banner"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...saved,
          v: 2,
          windows: Object.fromEntries(
            (Object.keys(wins) as WindowApp[]).map((id) => [
              id,
              {
                open: id === "contact" ? false : wins[id].open,
                minimized: id === "contact" ? false : wins[id].minimized,
                maximized: id === "contact" ? false : wins[id].maximized,
                z: wins[id].z,
                rect: wins[id].rect,
              },
            ]),
          ),
        }),
      );
    } catch {}
  }, [wins, hydrated]);

  const focused = useMemo<WindowApp | null>(() => {
    let best: WindowApp | null = null;
    let z = -1;
    (Object.keys(wins) as WindowApp[]).forEach((id) => {
      const w = wins[id];
      if (w.open && !w.minimized && w.z > z) {
        z = w.z;
        best = id;
      }
    });
    return best;
  }, [wins]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen((open) => !open);
        return;
      }
      if (event.key === "Escape" && !cmdOpen && focused) {
        event.preventDefault();
        const activeId: WindowApp = focused;
        setWins((prev) => ({ ...prev, [activeId]: { ...prev[activeId], open: false } }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen, focused]);

  function bumpZ(id: WindowApp) {
    if (id === "contact") {
      dismissNudge();
    } else {
      markEngaged();
    }
    setWins((prev) => {
      const nextZ = Math.max(zTop, ...Object.values(prev).map((w) => w.z)) + 1;
      setZTop(nextZ);
      const visibleCount = (Object.keys(prev) as WindowApp[]).filter(
        (key) => key !== id && prev[key].open && !prev[key].minimized,
      ).length;
      const shouldCenter = !prev[id].open && prev[id].z <= 1;
      return {
        ...prev,
        [id]: {
          ...prev[id],
          z: nextZ,
          minimized: false,
          open: true,
          rect: shouldCenter ? centeredRect(id, visibleCount % 3) : prev[id].rect,
        },
      };
    });
  }

  function returnToStage() {
    setStageHidden(false);
    if (!focused) return;
    setWins((prev) => {
      const next = { ...prev };
      (Object.keys(next) as WindowApp[]).forEach((id) => {
        if (next[id].open && !next[id].minimized) {
          next[id] = { ...next[id], minimized: true };
        }
      });
      return next;
    });
  }

  function openApp(name: AppName) {
    if (name === "theme") {
      toggle();
      track("theme_changed");
      track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
      return;
    }
    if (name === "resume") track("resume_view");
    if (name === "work" && !wins.work.open) {
      setSelectedProject(null);
    }
    bumpZ(name);
  }

  // Dock tap toggles: tap a closed/minimized app to open it, tap the
  // focused open app again to glide it back to the dock (state kept),
  // tap an open-but-background app to raise it first.
  function toggleApp(name: AppName) {
    if (name !== "theme") {
      const win = wins[name];
      if (win.open && !win.minimized && focused === name) {
        setWins((prev) => ({ ...prev, [name]: { ...prev[name], minimized: true } }));
        return;
      }
    }
    openApp(name);
  }

  // Dock keyboard shortcuts (Marco Dec 30): G Gon, P Projects,
  // N Notes, M Message, R Resume, D Dark/Light. Same toggle as dock
  // tap. Never while typing, with modifiers, or command palette open.
  useEffect(() => {
    const map: Record<string, AppName> = {
      g: "chat", p: "work", n: "about", m: "contact", r: "resume", d: "theme",
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || cmdOpen) return;
      const t = event.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT","TEXTAREA","SELECT"].includes(t.tagName))) return;
      const app = map[event.key.toLowerCase()];
      if (!app) return;
      event.preventDefault();
      toggleApp(app);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // toggleApp reads current wins/focused/theme; rebind each render state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wins, focused, theme, cmdOpen]);

  function openWork(slug: Project["slug"] | null = null) {
    if (slug) track("project_click", { project_slug: slug });
    setSelectedProject(slug);
    bumpZ("work");
  }

  function openNote(noteId: string) {
    if (noteId === "services") track("pricing_view");
    setActiveNote(noteId);
    bumpZ("about");
  }

  function openContact() {
    dismissNudge();
    track("start_brief_click");
    bumpZ("contact");
  }

  const commandEntries: CommandEntry[] = useMemo(
    () => [
      ...projects.map((project) => ({
        id: `project-${project.slug}`,
        group: "Case Studies" as const,
        label: project.title,
        hint: project.href ? "Case study + live app" : "Case study",
        run: () => openWork(project.slug),
      })),
      ...desktopNotes.map((note) => ({
        id: `note-${note.id}`,
        group: "Notes & Apps" as const,
        label: `Notes: ${note.title}`,
        hint: note.readTime ?? "Read note",
        run: () => openNote(note.id),
      })),
      {
        id: "app-chat",
        group: "Notes & Apps",
        label: "Open Gon",
        hint: "Scripted guide",
        run: () => bumpZ("chat"),
      },
      {
        id: "app-resume",
        group: "Notes & Apps",
        label: "Open Resume",
        hint: "Printable PDF view",
        run: () => bumpZ("resume"),
      },
      {
        id: "app-contact",
        group: "Notes & Apps",
        label: "Message Marco",
        hint: "Freelance brief or 30-min call",
        run: () => openContact(),
      },
      {
        id: "page-apply",
        group: "Notes & Apps",
        label: "Work with Marco",
        hint: "Discovery application",
        run: () => { window.location.href = "/apply/"; },
      },
      {
        id: "page-orlando",
        group: "Notes & Apps",
        label: "Orlando businesses",
        hint: "Local offer page",
        run: () => { window.location.href = "/orlando/"; },
      },
      {
        id: "page-promise",
        group: "Notes & Apps",
        label: "Written promise",
        hint: "Pricing and terms in writing",
        run: () => { window.location.href = "/promise/"; },
      },
      {
        id: "app-pricing",
        group: "Notes & Apps",
        label: "Serrano Signal pricing",
        hint: `Founding Client Discovery: ${offerCopy.founding} (regular ${offerCopy.discovery}, first ${offerCopy.spots} clients)`,
        run: () => openNote("services"),
      },
      ...playlist.map((trackItem, idx) => ({
        id: `track-${trackItem.id}`,
        group: "On Rotation" as const,
        label: `Play "${trackItem.title}"`,
        hint: trackItem.artist,
        run: () => requestPlayTrack(idx),
      })),
      {
        id: "theme-toggle",
        group: "Appearance",
        label: theme === "ios" ? "Switch to Dark Mode" : "Switch to Light Mode",
        hint: "60/30/10 studio theme",
        run: () => {
          toggle();
          track("theme_changed");
      track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, zTop],
  );

  const apps: { name: AppName; label: string; short: string; key: string }[] = [
    { name: "chat", label: desktopCopy.apps.chat, short: "Gon", key: "G" },
    { name: "work", label: desktopCopy.apps.work, short: "Projects", key: "P" },
    { name: "about", label: desktopCopy.apps.about, short: "Notes", key: "N" },
    { name: "contact", label: desktopCopy.apps.contact, short: "Message", key: "M" },
    { name: "resume", label: desktopCopy.apps.resume, short: "Resume", key: "R" },
    {
      name: "theme",
      label: theme === "ios" ? "Switch to dark mode" : "Switch to light mode",
      short: theme === "ios" ? "Dark" : "Light",
      key: "D",
    },
  ];

  const moreShippedProjects = moreShippedSlugs
    .map((slug) => getProject(slug))
    .filter((project): project is Project => Boolean(project));
  const activeTitle = focused ? desktopCopy.apps[focused] : null;
  const stageInert = Boolean(focused) || stageHidden;
  const showMessageNudge =
    hydrated && nudgeMinElapsed && nudgeEngaged && !nudgeDismissed && !consentVisible && !wins.contact.open;

  function onDesktopClick(event: ReactMouseEvent) {
    if (!focused) return;
    const target = event.target as HTMLElement;
    if (target.closest(".desk-window, .dock, .mac-menu, .cmd-backdrop, .stage-toggle-wrap, .message-nudge")) return;
    returnToStage();
  }

  return (
    <main className="desktop" id="main" onClick={onDesktopClick}>
      <header className="mac-menu">
        <div className="menu-left">
          <h1 className="menu-brand-wrap">
            <button type="button" className="menu-home-btn" onClick={returnToStage} aria-label="Marco Serrano, show studio stage">
              <BrandMark size={20} className="menu-glyph-mark" />
              <span className="menu-brand">Marco Serrano</span>
            </button>
          </h1>
          {activeTitle ? (
            <>
              <span className="menu-sep" aria-hidden="true">
                /
              </span>
              <span className="menu-active">{activeTitle}</span>
            </>
          ) : null}
        </div>
        <div className="menu-right">
          <MusicPlayer variant="menubar" />
          <button
            type="button"
            className="menu-cmd-btn"
            onClick={() => setCmdOpen(true)}
            aria-label="Open quick command palette"
          >
            <span>Jump</span>
            <kbd>⌘K</kbd>
          </button>
          <button type="button" className="menu-status-btn" onClick={openContact}>
            <span className="status-dot" aria-hidden="true" />
            <span>Now booking Discovery</span>
          </button>
          <span className="menu-clock tabular-nums">{time}</span>
        </div>
      </header>

      <ParticleWave />

      {/* Stage Hide / Show Control: sits above the Bento grid and reveals the full canvas */}
      {!focused ? (
        <div className="stage-toggle-wrap">
          <button
            type="button"
            className={`stage-toggle-btn ${stageHidden ? "is-stage-hidden" : ""}`}
            aria-expanded={!stageHidden}
            aria-controls="studio-stage-wall"
            onClick={() => setStageHidden((hidden) => !hidden)}
          >
            {stageHidden ? (
              <>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M2.2 10s2.8-5 7.8-5 7.8 5 7.8 5-2.8 5-7.8 5-7.8-5-7.8-5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <circle cx="10" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.6" />
                </svg>
                <span>Show stage</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M3 3l14 14M8.3 8.4a2.3 2.3 0 0 0 3.3 3.3M5.6 5.9C3.6 7.3 2.2 10 2.2 10s2.8 5 7.8 5c1.5 0 2.9-.4 4-.9M10 5c4.3 0 7.1 3.7 7.7 4.9-.4.7-1.2 1.8-2.3 2.8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Hide stage</span>
              </>
            )}
          </button>
        </div>
      ) : null}

      {/* Mathematically Centered 12-Column Zero-Redundancy Studio Bento Stage */}
      <section
        id="studio-stage-wall"
        className={`studio-wall ${focused ? "is-receded" : ""} ${stageHidden ? "is-hidden" : ""}`}
        aria-label="Studio stage"
        aria-hidden={stageInert || undefined}
        inert={stageInert || undefined}
        onClick={focused ? returnToStage : undefined}
      >
        <div className="bento-stage" onClick={(event) => { if (!focused) event.stopPropagation(); }}>
          {/* Tile 1 (7 col): Manifesto + Primary CTAs + Integrated Social Strip */}
          <article className="bento-card bento-hero">
            <div className="bento-hero-top">
              <p className="studio-meta tabular-nums">
                <span>ORLANDO, FL</span>
                <span aria-hidden="true">·</span>
                <span>PRODUCT &amp; UI/UX</span>
                <span aria-hidden="true">·</span>
                <span>DIGITAL MARKETING</span>
              </p>
              <p className="studio-headline">
                I build the <span className="studio-headline-accent">smaller thing</span> that fixes the flow.
              </p>
              <p className="studio-sub">
                I watch how people actually get work done, find the part that wastes everyone&apos;s time, and build the simpler version. Then I check if it actually worked.
              </p>
            </div>
            <div className="bento-hero-footer">
              <div className="bento-hero-actions">
                <a
                  className="bento-primary-btn is-magnetic"
                  href="/apply/"
                  onClick={() => track("start_brief_click")}
                  onPointerMove={(event: ReactPointerEvent<HTMLAnchorElement>) => {
                    if (event.pointerType !== "mouse") return;
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
                    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
                    event.currentTarget.style.setProperty("--mag-x", `${x.toFixed(1)}px`);
                    event.currentTarget.style.setProperty("--mag-y", `${y.toFixed(1)}px`);
                  }}
                  onPointerLeave={(event: ReactPointerEvent<HTMLAnchorElement>) => {
                    event.currentTarget.style.setProperty("--mag-x", "0px");
                    event.currentTarget.style.setProperty("--mag-y", "0px");
                  }}
                >
                  Start a brief
                </a>
                <button type="button" className="bento-secondary-btn" onClick={() => openNote("about")}>
                  Read my story
                </button>
              </div>
              <nav className="bento-socials" aria-label="Social links">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                  >
                    <SocialIcon name={link.id} />
                  </a>
                ))}
              </nav>
            </div>
          </article>

          {/* Tile 2 (5 col): Flagship Proof (Demo Drive Hub) */}
          <article className="bento-card bento-proof">
            <div className="bento-card-head">
              <span className="bento-kicker">Flagship proof</span>
              {flagshipProject.href ? (
                <a
                  href={flagshipProject.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-live-pill is-magnetic"
                  aria-label="Open live Demo Drive Hub"
                  onPointerMove={(event: ReactPointerEvent<HTMLAnchorElement>) => {
                    if (event.pointerType !== "mouse") return;
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
                    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
                    event.currentTarget.style.setProperty("--mag-x", `${x.toFixed(1)}px`);
                    event.currentTarget.style.setProperty("--mag-y", `${y.toFixed(1)}px`);
                  }}
                  onPointerLeave={(event: ReactPointerEvent<HTMLAnchorElement>) => {
                    event.currentTarget.style.setProperty("--mag-x", "0px");
                    event.currentTarget.style.setProperty("--mag-y", "0px");
                  }}
                >
                  Demo Drive Hub live ↗
                </a>
              ) : null}
            </div>
            <div className="bento-proof-copy">
              <h2>{flagshipProject.title}</h2>
              <p>Manual whiteboard to shared booking in 30 to 60 seconds.</p>
            </div>
            <div className="bento-proof-stats" aria-label="Measured outcomes">
              <div>
                <strong className="tabular-nums">147</strong>
                <span>Drives</span>
              </div>
              <div>
                <strong className="tabular-nums">15</strong>
                <span>Advisors</span>
              </div>
              <div>
                <strong className="tabular-nums">0</strong>
                <span>Clashes</span>
              </div>
            </div>
            <div className="bento-proof-actions">
              <button
                type="button"
                className="bento-card-link"
                onClick={() => openWork("demo-drive-hub")}
              >
                <span>Read case study</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>

          {/* Tile 3 (7 col): Remaining 3 Shipped Live Products */}
          <article className="bento-card bento-shipped" id="work">
            <div className="bento-card-head">
              <span className="bento-kicker">More shipped work</span>
              <button type="button" className="bento-ghost-link" onClick={() => openWork(null)}>
                All work →
              </button>
            </div>
            <div className="bento-shipped-list">
              {moreShippedProjects.map((project, idx) => (
                <div key={project.slug} className="bento-shipped-row">
                  <button
                    type="button"
                    className="bento-shipped-main"
                    onClick={() => openWork(project.slug)}
                  >
                    <span className="bento-shipped-idx tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="bento-shipped-text">
                      <strong>{project.title}</strong>
                      <span>{stageSubtitles[project.slug] ?? project.metric}</span>
                    </span>
                    <span className="bento-shipped-cue" aria-hidden="true">
                      {project.demos ? `${project.demos.length} demos →` : "Read →"}
                    </span>
                  </button>
                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bento-shipped-live"
                      aria-label={project.hrefLabel ? `${project.hrefLabel}: ${project.title}` : `Open live project: ${project.title}`}
                    >
                      {project.hrefLabel?.includes("GitHub") ? "Code ↗" : project.slug === "coursework" ? "Folder ↗" : `${project.title} live ↗`}
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </article>

          {/* Tile 4 (5 col): Serrano Signal Founding Offer (process/outcome, price-free on stage) */}
          <aside className="bento-card bento-notes" aria-label="Serrano Signal founding offer">
            <div className="bento-card-head">
              <span className="studio-note-kicker">
                <span>Serrano Signal</span>
              </span>
            </div>
            <div className="bento-offer-copy">
              <h2 className="bento-offer-heading">Start with Discovery</h2>
              <p className="bento-note-quote">
                We find the bottleneck first, before anyone builds the wrong thing.
              </p>
              <p className="bento-offer-meta tabular-nums">
                {offerCopy.timeline} · Marco runs the calls
              </p>
            </div>
            <div className="bento-note-actions bento-offer-actions">
              <button type="button" className="studio-note-next" onClick={() => openNote("services")}>
                See how it works
              </button>
            </div>
            <nav className="discover-links discover-links-card" aria-label="Serrano Signal pages">
              <a href="/teardown/">Sample teardown</a>
              <a href="/orlando/">Orlando businesses</a>
              <a href="/promise/">Written promise</a>
            </nav>
          </aside>
        </div>
      </section>

      <DesktopWindow
        id="chat"
        title={desktopCopy.apps.chat}
        z={wins.chat.z}
        open={wins.chat.open}
        minimized={wins.chat.minimized}
        maximized={wins.chat.maximized}
        isFocused={focused === "chat"}
        rect={wins.chat.rect}
        className="is-chat-window"
        onFocus={() => bumpZ("chat")}
        onClose={() => setWins((p) => ({ ...p, chat: { ...p.chat, open: false } }))}
        onMinimize={() => setWins((p) => ({ ...p, chat: { ...p.chat, minimized: true } }))}
        onToggleMaximize={() => setWins((p) => ({ ...p, chat: { ...p.chat, maximized: !p.chat.maximized } }))}
        onMove={(rect) => setWins((p) => ({ ...p, chat: { ...p.chat, rect } }))}
      >
        <Chat desktopFrame onOpenProject={(slug) => openWork(slug)} onOpenResume={() => openApp("resume")} />
      </DesktopWindow>

      <DesktopWindow
        id="work"
        title={desktopCopy.apps.work}
        z={wins.work.z}
        open={wins.work.open}
        minimized={wins.work.minimized}
        maximized={wins.work.maximized}
        isFocused={focused === "work"}
        rect={wins.work.rect}
        className="is-work-window"
        onFocus={() => bumpZ("work")}
        onClose={() => setWins((p) => ({ ...p, work: { ...p.work, open: false } }))}
        onMinimize={() => setWins((p) => ({ ...p, work: { ...p.work, minimized: true } }))}
        onToggleMaximize={() => setWins((p) => ({ ...p, work: { ...p.work, maximized: !p.work.maximized } }))}
        onMove={(rect) => setWins((p) => ({ ...p, work: { ...p.work, rect } }))}
      >
        {selectedProject ? (
          <CaseStudyApp slug={selectedProject} onBack={() => setSelectedProject(null)} onContact={openContact} />
        ) : (
          <ProjectsApp
            onOpen={(slug) => {
              markEngaged();
              setSelectedProject(slug);
            }}
          />
        )}
      </DesktopWindow>

      <DesktopWindow
        id="about"
        title={desktopCopy.apps.about}
        z={wins.about.z}
        open={wins.about.open}
        minimized={wins.about.minimized}
        maximized={wins.about.maximized}
        isFocused={focused === "about"}
        rect={wins.about.rect}
        className="is-about-window"
        onFocus={() => bumpZ("about")}
        onClose={() => setWins((p) => ({ ...p, about: { ...p.about, open: false } }))}
        onMinimize={() => setWins((p) => ({ ...p, about: { ...p.about, minimized: true } }))}
        onToggleMaximize={() => setWins((p) => ({ ...p, about: { ...p.about, maximized: !p.about.maximized } }))}
        onMove={(rect) => setWins((p) => ({ ...p, about: { ...p.about, rect } }))}
      >
        <NotesApp activeId={activeNote} onChange={setActiveNote} />
      </DesktopWindow>

      <DesktopWindow
        id="contact"
        title={desktopCopy.apps.contact}
        z={wins.contact.z}
        open={wins.contact.open}
        minimized={wins.contact.minimized}
        maximized={wins.contact.maximized}
        isFocused={focused === "contact"}
        rect={wins.contact.rect}
        className="is-contact-window"
        onFocus={() => bumpZ("contact")}
        onClose={() => setWins((p) => ({ ...p, contact: { ...p.contact, open: false } }))}
        onMinimize={() => setWins((p) => ({ ...p, contact: { ...p.contact, minimized: true } }))}
        onToggleMaximize={() =>
          setWins((p) => ({ ...p, contact: { ...p.contact, maximized: !p.contact.maximized } }))
        }
        onMove={(rect) => setWins((p) => ({ ...p, contact: { ...p.contact, rect } }))}
      >
        <ContactApp />
      </DesktopWindow>

      <DesktopWindow
        id="resume"
        title={desktopCopy.apps.resume}
        z={wins.resume.z}
        open={wins.resume.open}
        minimized={wins.resume.minimized}
        maximized={wins.resume.maximized}
        isFocused={focused === "resume"}
        rect={wins.resume.rect}
        className="is-resume-window"
        onFocus={() => bumpZ("resume")}
        onClose={() => setWins((p) => ({ ...p, resume: { ...p.resume, open: false } }))}
        onMinimize={() => setWins((p) => ({ ...p, resume: { ...p.resume, minimized: true } }))}
        onToggleMaximize={() => setWins((p) => ({ ...p, resume: { ...p.resume, maximized: !p.resume.maximized } }))}
        onMove={(rect) => setWins((p) => ({ ...p, resume: { ...p.resume, rect } }))}
      >
        <div className="resume-app">
          <ResumeView />
        </div>
      </DesktopWindow>

      <nav className="dock" aria-label={desktopCopy.dock}>
        {apps.map((app) => {
          const win = app.name === "theme" ? null : wins[app.name];
          const isOpen = !!win?.open;
          const isActive = focused === app.name;
          return (
            <button
              key={app.name}
              type="button"
              onClick={() => toggleApp(app.name)}
              className={`dock-slot ${isActive ? "is-active" : ""} ${isOpen ? "is-open" : ""}`}
              aria-label={`${app.label} (press ${app.key})`}
              aria-keyshortcuts={app.key}
              title={`${app.short} · press ${app.key}`}
              aria-current={app.name !== "theme" && isActive ? "true" : undefined}
              aria-expanded={app.name === "theme" ? undefined : !!(win?.open && !win?.minimized)}
              aria-controls={app.name === "theme" ? undefined : `window-${app.name}`}
              aria-pressed={app.name === "theme" ? theme === "dark" : undefined}
            >
              <span className={`dock-item dock-${app.name}`}>
                <AppIcon name={app.name} theme={theme} />
              </span>
              <span className="dock-label">{app.short}</span>
            </button>
          );
        })}
      </nav>

      {showMessageNudge ? (
        <aside className="message-nudge" aria-label="Message Marco">
          <button
            type="button"
            className="message-nudge-action"
            onClick={() => {
              dismissNudge();
              openContact();
            }}
          >
            <span className="message-nudge-title">Message Marco</span>
            <span className="message-nudge-sub">Send a brief or ask directly</span>
          </button>
          <button
            type="button"
            className="message-nudge-close"
            onClick={dismissNudge}
            aria-label="Dismiss message prompt"
          >
            <span aria-hidden="true">×</span>
          </button>
        </aside>
      ) : null}

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} entries={commandEntries} />
    </main>
  );
}

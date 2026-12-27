"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { FormEvent, useEffect, useReducer, useRef, useState } from "react";
import { composerSuggestions, conversation, type Choice, type Message, type NodeId, socialLinks, uiCopy } from "@/content/conversation";
import { getProject, type Project } from "@/content/projects";
import type { GonAnswer } from "@/lib/gonMatcher";
import type { OnDeviceStatus } from "@/lib/gonOnDevice";
import { useTheme } from "@/lib/theme";
import { track } from "@/lib/tracking";
import * as offerModule from "@/content/offer";
import { SocialIcon } from "./Icons";

// Brief form and resume load when a visitor actually reaches them.
const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  loading: () => <div className="window-placeholder" aria-hidden="true" />,
});
const ResumeView = dynamic(() => import("./ResumeView").then((m) => m.ResumeView), {
  loading: () => <div className="window-placeholder" aria-hidden="true" />,
});

// Music player kept per Marco; lazy-loaded so it stays out of the home
// bundle, with reserved space so the cover art cannot shift the shell.
const MusicPlayer = dynamic(() => import("./MusicPlayer").then((m) => m.MusicPlayer), {
  ssr: false,
  loading: () => <div className="music-placeholder" aria-hidden="true" />,
});

// Gon retrieval brain and corpus load on first chat interaction (composer
// focus or first question), not with the shell.
let gonMatcherPromise: Promise<typeof import("@/lib/gonMatcher")> | null = null;
function loadGonMatcher() {
  gonMatcherPromise ??= import("@/lib/gonMatcher");
  return gonMatcherPromise;
}

type TranscriptTurn = {
  key: string;
  userPrompt?: string;
  typing?: boolean;
  nodeId?: NodeId;
  messages: Message[];
  choices: Choice[];
  followUps?: Choice[];
  showResume?: boolean;
  aiLabel?: boolean;
  mobileMore?: string[];
};

type State = {
  ready: boolean;
  turns: TranscriptTurn[];
  audience: string;
  lastProject?: string;
  lastSeen?: string;
};

const storageKey = "marco-portfolio-v1";

// Founding offer, single-sourced from content/offer.ts (either a
// `foundingOffer` or an `offer` export; prices may be numbers or strings).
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


// Mobile word budget (Marco, Dec 27 2026): phone screens carry one idea,
// plain words, and a "More detail" disclosure for the full text. Desktop
// Gon and Main Stage keep the long copy untouched.
const mobileShort: Record<string, { messages: Message[]; choices?: Choice[] }> = {
  start: {
    messages: [
      { kind: "text", text: "Yo, welcome in. I am Gon." },
      { kind: "text", text: "Quick one: when did a website last make booking easy?" },
    ],
    choices: [
      { label: "Whiteboard story", next: "demo-drive-hub" },
      { label: "Show the work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
    ],
  },
  services: {
    messages: [
      {
        kind: "text",
        text: `Founding Client Discovery ${formatPrice(foundingOffer.foundingPrice, "$400")} (regular ${formatPrice(foundingOffer.discoveryPrice, "$600")}) · 7 to 10 days. Start here.`,
      },
      {
        kind: "text",
        text: `Design ${formatPrice(foundingOffer.designPrice, "$1,500")} · Launch ${formatPrice(foundingOffer.launchPrice, "$900")}. Pay 50/50. Marco runs the calls.`,
      },
    ],
  },
  work: { messages: [{ kind: "text", text: "Eight projects. Which problem looks familiar?" }] },
  about: {
    messages: [
      { kind: "text", text: "Marco, Orlando. UI/UX, product, digital marketing." },
      { kind: "text", text: "He finds the step everyone hates. Then removes it." },
    ],
  },
  personal: {
    messages: [
      { kind: "text", text: "Orlando, girlfriend, dog Penny, cats Pixel and Spock." },
      { kind: "text", text: "Hunter x Hunter fan. Yes, that is why I am Gon." },
    ],
  },
  contact: { messages: [{ kind: "text", text: "Tell Marco what is stuck, in your own words." }] },
  resume: { messages: [{ kind: "text", text: "The official version, below." }] },
  returning: { messages: [{ kind: "text", text: "Yo, welcome back. Where were we?" }] },
  fallback: { messages: [{ kind: "text", text: "Outside what I know, so no guessing. Try the work." }] },
  thanks: { messages: [{ kind: "text", text: "Got it. That went straight to Marco." }] },
};

const mobileChoiceLabels: Record<string, string> = {
  "Tell me the whiteboard story": "Whiteboard story",
  "Show me the work": "Show the work",
  "Show me the work first": "Show the work",
  "Show me another one": "More work",
  "I have a problem like this": "My problem",
  "Okay, what does it cost?": "What does it cost?",
  "Wait, what does it cost?": "What does it cost?",
  "See shipped work": "Work",
  "Back to projects": "Work",
  "See another project": "More work",
  "Concept demos (7 local businesses)": "Concept demos",
  "Digital marketing coursework": "Coursework",
  "The Shape of AI Anxiety": "AI Anxiety",
  "Gon, this portfolio (archive)": "Gon (archive)",
  "More personal context": "Personal",
};

function mobileTurn(turn: TranscriptTurn): TranscriptTurn {
  const node = turn.nodeId ? conversation[turn.nodeId] : undefined;
  // Only scripted nodes get the short cut; typed Gon answers keep their
  // facts and use the long-bubble disclosure in render instead.
  if (!node || turn.messages !== node.messages) return turn;
  const short = mobileShort[turn.nodeId as string];
  const relabel = (choices: Choice[]) =>
    choices.map((choice) => ({ ...choice, label: mobileChoiceLabels[choice.label] ?? choice.label }));
  if (short) {
    const extra: Message[] = turn.messages.filter((m) => m.kind === "form" || m.kind === "link");
    return {
      ...turn,
      messages: [...short.messages, ...extra],
      choices: relabel(short.choices ?? turn.choices),
      followUps: undefined,
      mobileMore: turn.messages
        .filter((m): m is Extract<Message, { kind: "text" }> => m.kind === "text")
        .map((m) => m.text),
    };
  }
  // Project nodes: card carries title, summary, metric. Blurb goes to More.
  if (turn.messages.some((m) => m.kind === "card")) {
    return {
      ...turn,
      messages: turn.messages.filter((m) => m.kind === "card"),
      choices: relabel(turn.choices),
      followUps: undefined,
      mobileMore: turn.messages
        .filter((m): m is Extract<Message, { kind: "text" }> => m.kind === "text")
        .map((m) => m.text)
        .slice(1),
    };
  }
  return { ...turn, choices: relabel(turn.choices), followUps: undefined };
}

// Pricing lives in its own Gon node when content provides one; fall back to
// the services node, then the brief, so the choice never dead-ends.
const pricingNodeId = (["pricing", "services", "contact"] as const).find(
  (id) => id in conversation,
) as NodeId;

function turnFromNode(id: NodeId, key: string, userPrompt?: string): TranscriptTurn {
  const node = conversation[id];
  return {
    key,
    userPrompt,
    nodeId: id,
    messages: node.messages,
    choices: node.choices,
    followUps: node.followUps,
    showResume: id === "resume",
  };
}

const initial: State = {
  ready: false,
  turns: [turnFromNode("start", "start")],
  audience: "unknown",
};

type Action =
  | { type: "load"; state: Partial<State> }
  | { type: "append"; turn: TranscriptTurn }
  | { type: "resolve"; key: string; answer: GonAnswer }
  | { type: "aiText"; key: string; text: string };

function reducer(state: State, action: Action): State {
  if (action.type === "load") return { ...state, ...action.state, ready: true };
  if (action.type === "aiText") {
    return {
      ...state,
      turns: state.turns.map((turn) =>
        turn.key === action.key
          ? {
              ...turn,
              aiLabel: true,
              messages: turn.messages.map((message, i) =>
                i === 0 && message.kind === "text"
                  ? { kind: "text" as const, text: action.text }
                  : message,
              ),
            }
          : turn,
      ),
    };
  }
  if (action.type === "resolve") {
    return {
      ...state,
      turns: state.turns.map((turn) =>
        turn.key === action.key
          ? {
              ...turn,
              typing: false,
              nodeId: action.answer.nodeId,
              messages: action.answer.messages,
              choices: action.answer.choices,
              followUps: action.answer.followUps,
              showResume: action.answer.showResume,
            }
          : turn,
      ),
      lastProject: action.answer.nodeId ? getProject(action.answer.nodeId)?.title ?? state.lastProject : state.lastProject,
      lastSeen: new Date().toISOString(),
    };
  }
  const project = action.turn.nodeId ? getProject(action.turn.nodeId) : undefined;
  return {
    ...state,
    turns: [...state.turns, action.turn].slice(-24),
    lastProject: project?.title ?? state.lastProject,
    lastSeen: new Date().toISOString(),
  };
}

export function Chat({
  onOpenProject,
  onOpenResume,
  desktopFrame = false,
}: {
  onOpenProject?: (slug: Project["slug"]) => void;
  onOpenResume?: () => void;
  desktopFrame?: boolean;
} = {}) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [theme, toggle] = useTheme();
  const [menu, setMenu] = useState(false);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLElement>(null);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const turnCount = useRef(1);
  const lastTopic = useRef<string | undefined>(undefined);
  const [aiStatus, setAiStatus] = useState<OnDeviceStatus>("unavailable");
  const [aiProgress, setAiProgress] = useState<number | null>(null);

  // Availability check only. No session, no model download on load.
  useEffect(() => {
    let live = true;
    import("@/lib/gonOnDevice").then(({ checkOnDevice }) =>
      checkOnDevice().then((status) => {
        if (live) setAiStatus(status);
      }),
    );
    return () => {
      live = false;
    };
  }, []);

  async function enableAi() {
    setAiStatus("downloading");
    const { enableOnDevice } = await import("@/lib/gonOnDevice");
    const ok = await enableOnDevice((loaded) => setAiProgress(Math.round(loaded * 100)));
    setAiProgress(null);
    setAiStatus(ok ? "enabled" : "unavailable");
    if (ok) track("on_device_ai_enabled");
  }

  useEffect(() => {
    dispatch({ type: "load", state: { turns: [turnFromNode("start", "start")] } });
    track("chat_start");
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    try {
      const existing = JSON.parse(localStorage.getItem(storageKey) || "{}");
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          ...existing,
          v: 1,
          audience: state.audience,
          lastProject: state.lastProject,
          lastSeen: state.lastSeen,
        }),
      );
    } catch {}
  }, [state]);

  useEffect(() => {
    if (!menu) return;
    const dialog = dialogRef.current;
    const focusables = dialog?.querySelectorAll<HTMLElement>(
      'button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false);
        return;
      }
      if (event.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      menuTriggerRef.current?.focus();
    };
  }, [menu]);

  // Scroll only the chat container (never the outer page) so the latest turn,
  // including choice sheet and follow-ups, sits fully above the composer after
  // append, typing resolution, and on-device AI updates.
  useEffect(() => {
    if (state.turns.length <= 1) return;
    const container = scrollRef.current;
    if (!container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: reduced ? "auto" : "smooth",
        });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [state.turns]);

  function pushAnswer(userPrompt: string | undefined, answer: GonAnswer, delay = 0) {
    const id = `turn-${turnCount.current++}`;
    if (answer.triggerTheme) {
      toggle();
      track("theme_changed");
      track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
    }
    if (answer.openResumeWindow && onOpenResume) onOpenResume();
    if (delay <= 0) {
      dispatch({
        type: "append",
        turn: {
          key: id,
          userPrompt,
          nodeId: answer.nodeId,
          messages: answer.messages,
          choices: answer.choices,
          followUps: answer.followUps,
          showResume: answer.showResume,
        },
      });
      if (answer.nodeId) history.replaceState(null, "", `#${answer.nodeId}`);
      return;
    }
    dispatch({
      type: "append",
      turn: { key: id, userPrompt, typing: true, messages: [], choices: [] },
    });
    window.setTimeout(() => {
      dispatch({ type: "resolve", key: id, answer });
      if (answer.nodeId) history.replaceState(null, "", `#${answer.nodeId}`);
    }, delay);
  }

  function visit(next: NodeId, userPrompt?: string) {
    if (next === "resume" && onOpenResume) onOpenResume();
    const node = conversation[next] ?? conversation.contact;
    pushAnswer(
      userPrompt,
      {
        nodeId: next,
        messages: node.messages,
        choices: node.choices,
        followUps: node.followUps,
        showResume: next === "resume",
        openResumeWindow: next === "resume",
      },
      userPrompt ? 520 : 0,
    );
    track("gon_chip_click", { chip_id: next });
    if (next === "resume") track("resume_view");
    if (/pricing/i.test(next)) track("pricing_view");
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    const { matchGonQuery } = await loadGonMatcher();
    const answer = matchGonQuery(trimmed, lastTopic.current);
    if (answer.topic) lastTopic.current = answer.topic;
    pushAnswer(trimmed, answer, 680);
    track("gon_question", { topic: answer.topic ?? answer.nodeId ?? "custom_query" });
    // Progressive enhancement: if the on-device model is already here
    // (or Marco's visitor enabled it), rephrase grounded in the same
    // facts. Any failure leaves the retrieval answer untouched.
    if ((aiStatus === "available" || aiStatus === "enabled") && answer.groundedFacts) {
      const key = `turn-${turnCount.current - 1}`;
      const facts = answer.groundedFacts;
      void (async () => {
        const { enableOnDevice, enhanceOnDevice } = await import("@/lib/gonOnDevice");
        if (aiStatus === "available") {
          const ok = await enableOnDevice();
          if (!ok) return;
          setAiStatus("enabled");
        }
        const enhanced = await enhanceOnDevice(trimmed, facts, (partial) =>
          dispatch({ type: "aiText", key, text: partial }),
        );
        if (enhanced) dispatch({ type: "aiText", key, text: enhanced });
      })();
    }
  }

  const navLinks: [string, NodeId][] = [
    ["Projects", "work"],
    [desktopFrame ? "About Marco" : "About", "about"],
    ["Resume", "resume"],
    [desktopFrame ? "Message Marco" : "Message", "contact"],
    ["What does it cost?", pricingNodeId],
  ];

  const showSuggestions = !text.trim();

  const displayTurns = desktopFrame ? state.turns : state.turns.map(mobileTurn);

  const latestTurn = state.turns[state.turns.length - 1];
  const announcement = latestTurn?.typing
    ? "Gon is typing"
    : (latestTurn?.messages
        .filter((message): message is Extract<Message, { kind: "text" }> => message.kind === "text")
        .map((message) => message.text)
        .join(" ") ?? "");

  return (
    <div className={`gon-chat relative flex h-full min-h-0 flex-col overflow-hidden ${desktopFrame ? "" : "mesh"}`}>
      <header className="gon-header flex min-h-14 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-3">
          <span className="gon-avatar" aria-hidden="true">
            G
          </span>
          <div>
            {desktopFrame ? (
              <strong className="block text-sm font-semibold leading-tight">Gon</strong>
            ) : (
              <h1 className="block text-sm font-semibold leading-snug">Gon</h1>
            )}
            <span className="block whitespace-nowrap text-xs text-[var(--app-muted)]">
              {desktopFrame ? "Online · portfolio answers only" : "Serrano Signal · Remote"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!desktopFrame && (
            <button
              type="button"
              onClick={() => {
                toggle();
                track("theme_changed");
      track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
              }}
              className="gon-ghost-btn"
            >
              {theme === "ios" ? "Dark" : "Light"}
            </button>
          )}
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => {
              setMenu(true);
              track("everything_opened");
            }}
            className="lime-chip-btn"
          >
            {uiCopy.everything}
          </button>
        </div>
      </header>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <section
        ref={scrollRef}
        className="chat-scroll chat-column mx-auto flex min-h-0 w-full flex-1 flex-col gap-3 overflow-y-auto px-4 pt-5 pb-6 lg:px-6"
        aria-label="Conversation with Gon"
      >
        {displayTurns.map((turn, index) => {
          const isLatest = index === displayTurns.length - 1;
          return (
            <div
              key={turn.key}
              ref={isLatest && displayTurns.length > 1 ? latestTurnRef : undefined}
              className="chat-turn flex flex-col gap-2"
            >
              {turn.userPrompt ? <p className="bubble outgoing">{turn.userPrompt}</p> : null}
              {turn.typing ? (
                <p className="bubble incoming" aria-label="Gon is typing">
                  <span className="gon-typing" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                </p>
              ) : null}
              {turn.messages.map((message, i) => {
                if (message.kind === "text") {
                  const words = message.text.split(/\s+/).filter(Boolean);
                  if (!desktopFrame && words.length > 42) {
                    const sentences = message.text.match(/[^.!?]+[.!?]+/g) ?? [message.text];
                    const head = sentences.slice(0, 2).join(" ").trim();
                    const rest = sentences.slice(2).join(" ").trim();
                    if (rest)
                      return (
                        <div key={i} className="bubble incoming">
                          <p>{head}</p>
                          <details className="gon-more">
                            <summary>More</summary>
                            <p>{rest}</p>
                          </details>
                        </div>
                      );
                  }
                  return (
                    <p key={i} className="bubble incoming">
                      {message.text}
                    </p>
                  );
                }
                if (message.kind === "form") return <ContactForm key={i} onSuccess={() => visit("thanks", "Sent")} />;
                if (message.kind === "link")
                  return (
                    <a
                      key={i}
                      href={message.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bubble incoming inline-flex min-h-11 items-center font-semibold underline"
                    >
                      {message.label}
                    </a>
                  );
                const project = getProject(message.slug)!;
                const caseAction = onOpenProject ? (
                  <button
                    type="button"
                    onClick={() => {
                      track("project_click", { project_slug: project.slug });
                      onOpenProject(project.slug);
                    }}
                    className="lime-chip-btn flex-1"
                  >
                    Read case study
                  </button>
                ) : (
                  <Link
                    onClick={() => track("project_click", { project_slug: project.slug })}
                    href={`/work/${project.slug}/`}
                    className="lime-chip-btn flex flex-1 items-center justify-center"
                  >
                    Read case study
                  </Link>
                );
                return (
                  <article key={i} className="chat-project-card my-1 w-full rounded-[20px] p-5">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--app-muted)]">
                      Project
                    </p>
                    <h3 className="text-xl font-bold tracking-tight">{project.title}</h3>
                    <p className="chat-project-summary mt-2 text-sm text-[var(--app-muted)]">{project.summary}</p>
                    <p className="mt-2.5 text-xs font-semibold text-[var(--accent-text)]">{project.metric}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {caseAction}
                      {project.href ? (
                        <a href={project.href} target="_blank" rel="noopener noreferrer" className="case-secondary-btn">
                          {project.hrefLabel ?? "View live"}
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
              {!desktopFrame && turn.mobileMore && turn.mobileMore.length > 0 ? (
                <details className="gon-more gon-more-turn">
                  <summary>More detail</summary>
                  {turn.mobileMore.map((text, i) => (
                    <p key={i}>{text}</p>
                  ))}
                </details>
              ) : null}
              {turn.aiLabel ? (
                <p className="px-1 text-[11px] text-[var(--app-muted)]">
                  On-device AI, grounded in portfolio facts. No data left your device.
                </p>
              ) : null}
              {turn.showResume && !onOpenResume ? <ResumeView /> : null}
              {isLatest && !turn.typing && turn.choices.length > 0 ? (
                <div className="choice-sheet mt-2 overflow-hidden rounded-[18px] border">
                  {turn.choices.map((choice) => (
                    <button
                      type="button"
                      key={choice.label}
                      onClick={() => visit(choice.next, choice.label)}
                      className="choice-row flex min-h-12 w-full items-center justify-between gap-3 border-b px-4 py-2.5 text-left text-sm font-medium last:border-b-0"
                    >
                      <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                      <span className="shrink-0" aria-hidden="true">›</span>
                    </button>
                  ))}
                  {turn.followUps?.map((choice) => (
                    <button
                      type="button"
                      key={choice.label}
                      onClick={() => visit(choice.next, choice.label)}
                      className="choice-row flex min-h-12 w-full items-center justify-between gap-3 border-b px-4 py-2.5 text-left text-sm font-medium text-[var(--app-muted)] last:border-b-0"
                    >
                      <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                      <span className="shrink-0" aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
        <div id="latest" aria-hidden="true" />
      </section>

      <footer className="composer-dock safe-bottom shrink-0 border-t px-3 py-3">
        <div className="chat-column mx-auto">
          {aiStatus === "downloadable" || aiStatus === "downloading" ? (
            <div className="flex pb-2">
              <button
                type="button"
                disabled={aiStatus === "downloading"}
                onClick={enableAi}
                className="suggest-chip"
                aria-label="Enable on-device AI answers. Downloads a small model to your device, runs locally, costs nothing."
              >
                {aiStatus === "downloading"
                  ? `Enabling on-device AI${aiProgress !== null ? ` ${aiProgress}%` : "..."}`
                  : "Enable on-device AI (free, runs on your device)"}
              </button>
            </div>
          ) : null}
          {desktopFrame && showSuggestions && (
            <div className="suggest-row flex gap-2 overflow-x-auto" aria-label={uiCopy.suggestionsLabel}>
              {composerSuggestions.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="suggest-chip"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setText("");
                    visit(item.next, item.label);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={send} className="composer-bar flex gap-2 rounded-[22px] border p-1.5">
            <label className="sr-only" htmlFor="composer">
              {uiCopy.composerPlaceholder}
            </label>
            <input
              id="composer"
              value={text}
              onFocus={() => void loadGonMatcher()}
              onChange={(e) => setText(e.target.value)}
              placeholder={desktopFrame ? uiCopy.composerPlaceholder : "Ask Gon"}
              className="min-h-11 min-w-0 flex-1 rounded-full border-0 bg-transparent px-3.5 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="lime-chip-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              {uiCopy.send}
            </button>
          </form>
        </div>
      </footer>

      {menu && (
        <div className="everything-scrim absolute inset-0 z-50 flex items-end bg-black/50" onClick={() => setMenu(false)}>
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={uiCopy.menuTitle}
            onClick={(e) => e.stopPropagation()}
            className="everything-sheet safe-bottom w-full"
          >
            <div className="everything-grabber" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between px-1">
              <h2 className="text-xl font-bold tracking-tight">{uiCopy.menuTitle}</h2>
              <button
                type="button"
                onClick={() => setMenu(false)}
                className="min-h-11 rounded-full px-4 text-sm font-medium text-[var(--app-muted)]"
              >
                {uiCopy.close}
              </button>
            </div>

            <p className="everything-label">{uiCopy.navHeading}</p>
            <div className="everything-group mb-4">
              {navLinks.map(([label, id]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => {
                    setMenu(false);
                    visit(id, label);
                  }}
                  className="everything-row"
                >
                  <span>{label}</span>
                  <span aria-hidden="true">›</span>
                </button>
              ))}
            </div>

            <p className="everything-label">{uiCopy.socialsHeading}</p>
            <div className="everything-socials mb-4">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="everything-social"
                  aria-label={link.label}
                >
                  <SocialIcon name={link.id} className="size-5" />
                  <span>{link.label}</span>
                </a>
              ))}
            </div>

            <div className="everything-group mb-3">
              <button
                type="button"
                className="everything-row"
                onClick={() => {
                  toggle();
                  track("theme_changed");
      track("theme_toggle", { theme: theme === "ios" ? "dark" : "ios" });
                }}
              >
                <span>Appearance</span>
                <span>{theme === "ios" ? "Light" : "Dark"}</span>
              </button>
            </div>
            {!desktopFrame && (
              <details className="music-mobile">
                <summary>On rotation</summary>
                <MusicPlayer />
              </details>
            )}
            {desktopFrame ? (
              <p className="px-1 text-xs leading-5 text-[var(--app-muted)]">{uiCopy.privacy}</p>
            ) : (
              <p className="px-1 text-xs leading-5 text-[var(--app-muted)]">
                Analytics only after you accept.{" "}
                <a className="underline" href="/privacy/">
                  Privacy
                </a>
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

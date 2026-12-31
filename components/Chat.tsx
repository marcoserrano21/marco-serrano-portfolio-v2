"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { FormEvent, MouseEvent, PointerEvent, useEffect, useReducer, useRef, useState } from "react";
import { conversation, type Choice, type Message, type NodeId, socialLinks, uiCopy } from "@/content/conversation";
import { getProject, projects, type Project } from "@/content/projects";
import type { GonAnswer } from "@/lib/gonMatcher";
import type { OnDeviceStatus } from "@/lib/gonOnDevice";
import { pickTurnChoices } from "@/lib/gonSuggestions.mjs";
import { useTheme } from "@/lib/theme";
import {
  canPersistVisitor,
  nextVisitorState,
  parseVisitorState,
  returningGreeting,
  SERVICE_DOORS,
  VISITOR_STORAGE_KEY,
} from "@/lib/personalization.mjs";
import type { VisitorState } from "@/lib/personalization";
import { privacyBlocked, readAnalyticsConsent, track, trackGonQuestion } from "@/lib/tracking";
import { LOADER_RESTART_KEY, VIEW_MODE_KEY, resolveViewMode } from "@/lib/viewMode.mjs";
import { GonAvatar } from "./GonAvatar";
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
  pending?: boolean;
  nodeId?: NodeId;
  topic?: string;
  choiceSetKey?: string;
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
// Gon conversation retention (Marco Dec 30): same-tab session only, so
// returning from ANY page, link, browser back/forward, or external
// same-tab navigation resumes where the visitor left off instead of
// resetting. Cleared when the tab closes; never localStorage, so typed
// questions do not outlive the tab.
const transcriptKey = "gon-transcript-v1";

// Returning-visitor memory (P2): non-PII only (visited, last topic,
// service door). Declined consent or DNT/GPC means no read, no write,
// and any stored value is cleared. See lib/personalization.mjs.
function readVisitor(): VisitorState | null {
  try {
    if (!canPersistVisitor(readAnalyticsConsent(), privacyBlocked())) {
      localStorage.removeItem(VISITOR_STORAGE_KEY);
      return null;
    }
    return parseVisitorState(localStorage.getItem(VISITOR_STORAGE_KEY)) as VisitorState | null;
  } catch {
    return null;
  }
}

function rememberVisitor(patch: { lastTopic?: string; serviceDoor?: string }) {
  try {
    if (!canPersistVisitor(readAnalyticsConsent(), privacyBlocked())) {
      localStorage.removeItem(VISITOR_STORAGE_KEY);
      return;
    }
    const next = nextVisitorState(
      parseVisitorState(localStorage.getItem(VISITOR_STORAGE_KEY)) as VisitorState | null,
      patch,
    );
    localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: Gon still works, nothing remembered */
  }
}

// Full multi-bubble copy shows on mobile for personal, about, and services
// (including Founding Client Discovery pricing) so nothing important is
// hidden behind "More detail". Only the initial hook and short utility turns
// stay trimmed here.
const mobileShort: Record<string, { messages: Message[]; choices?: Choice[] }> = {
  start: {
    messages: [
      { kind: "text", text: "Hey, I'm Gon!" },
      { kind: "text", text: "I'll help you get to know Marco." },
      { kind: "text", text: "Websites, marketing, and AI tools for people ready to grow. What sounds good?" },
    ],
    choices: [
      { label: "Who is Marco?", next: "personal" },
      { label: "What has Marco built?", next: "work" },
      { label: "How can Marco help my business?", next: "services" },
    ],
  },
  contact: { messages: [{ kind: "text", text: "Tell Marco what is stuck, in your own words." }] },
  resume: { messages: [{ kind: "text", text: "The official version, below." }] },
  returning: { messages: [{ kind: "text", text: "Hey, welcome back!" }, { kind: "text", text: "I'll help you get to know Marco." }, { kind: "text", text: "Websites, marketing, and AI tools for people ready to grow. What sounds good?" }] },
  fallback: { messages: [{ kind: "text", text: "Hmm, I don't know that one yet." }, { kind: "text", text: "I won't guess. Ask me about Marco, his work, or your business, okay?" }] },
  thanks: { messages: [{ kind: "text", text: "Got it! That went straight to Marco." }] },
};

const mobileChoiceLabels: Record<string, string> = {
  "Tell me the whiteboard story": "Whiteboard story",
  "Show me the work": "Show the work",
  "Show me the work first": "Show the work",
  "Okay, what does it cost?": "What does it cost?",
  "Wait, what does it cost?": "What does it cost?",
  "See shipped work": "Shipped work",
  "Back to projects": "All projects",
  "Concept demos (7 local businesses)": "Concept demos",
  "Digital marketing coursework": "Coursework",
  "The Shape of AI Anxiety": "AI Anxiety",
  "Gon, this portfolio (archive)": "Gon (archive)",
  "More personal context": "Personal",
};

function mobileTurn(turn: TranscriptTurn): TranscriptTurn {
  const node = turn.nodeId ? conversation[turn.nodeId] : undefined;
  // Only scripted short-hook and utility nodes get the compact cut.
  // Personal, about, services, and typed answers show in full on mobile.
  if (!node || turn.messages !== node.messages) return turn;
  const short = mobileShort[turn.nodeId as string];
  if (short) {
    const extra: Message[] = turn.messages.filter((m) => m.kind === "form" || m.kind === "link");
    return {
      ...turn,
      messages: [...short.messages, ...extra],
      choices: short.choices ?? turn.choices,
      followUps: short.choices ? undefined : turn.followUps,
      mobileMore: undefined,
    };
  }
  // Project nodes: card carries title, summary, metric. Narrative blurb goes to More.
  if (turn.messages.some((m) => m.kind === "card")) {
    return {
      ...turn,
      messages: turn.messages.filter((m) => m.kind === "card"),
      mobileMore: turn.messages
        .filter((m): m is Extract<Message, { kind: "text" }> => m.kind === "text")
        .map((m) => m.text)
        .slice(1),
    };
  }
  return turn;
}

// Pricing lives in its own Gon node when content provides one; fall back to
// the services node, then the brief, so the choice never dead-ends.
const pricingNodeId = (["cost", "services", "contact"] as const).find(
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
  | { type: "append"; turn: TranscriptTurn; mobile: boolean }
  | { type: "resolve"; key: string; answer: GonAnswer; mobile: boolean }
  | { type: "aiText"; key: string; text: string };

function visitedTargets(turns: TranscriptTurn[]): string[] {
  return [...new Set(turns.flatMap((t) => [t.nodeId, t.topic]).filter((v): v is string => Boolean(v)))];
}

function lastChoiceSetKey(turns: TranscriptTurn[]): string {
  for (let i = turns.length - 1; i >= 0; i--) {
    if (turns[i].choiceSetKey) return turns[i].choiceSetKey!;
  }
  return "";
}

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
    const priorTurns = state.turns.filter((t) => t.key !== action.key);
    const picked = pickTurnChoices({
      topic: action.answer.topic,
      nodeId: action.answer.nodeId,
      baseChoices: action.answer.choices,
      baseFollowUps: action.answer.followUps,
      visitedNodes: visitedTargets(priorTurns),
      previousChoiceSetKey: lastChoiceSetKey(priorTurns),
      turnIndex: priorTurns.length,
      mobile: action.mobile,
    });
    return {
      ...state,
      turns: state.turns.map((turn) =>
        turn.key === action.key
          ? {
              ...turn,
              typing: false,
              pending: false,
              nodeId: action.answer.nodeId,
              topic: action.answer.topic,
              choiceSetKey: picked.setKey,
              messages: action.answer.nodeId === "work" ? conversation.work.messages : picked.reset && picked.resetLine ? [...action.answer.messages, { kind: "text" as const, text: picked.resetLine }] : action.answer.messages,
              choices: picked.choices,
              followUps: picked.followUps,
              showResume: action.answer.showResume,
            }
          : turn,
      ),
      lastProject: action.answer.nodeId ? getProject(action.answer.nodeId)?.title ?? state.lastProject : state.lastProject,
      lastSeen: new Date().toISOString(),
    };
  }
  const project = action.turn.nodeId ? getProject(action.turn.nodeId) : undefined;
  let nextTurn = action.turn;
  if (!action.turn.typing) {
    const picked = pickTurnChoices({
      topic: action.turn.topic,
      nodeId: action.turn.nodeId,
      baseChoices: action.turn.choices,
      baseFollowUps: action.turn.followUps,
      visitedNodes: visitedTargets(state.turns),
      previousChoiceSetKey: lastChoiceSetKey(state.turns),
      turnIndex: state.turns.length,
      mobile: action.mobile,
    });
    nextTurn = {
      ...action.turn,
      messages: picked.reset && picked.resetLine ? [...action.turn.messages, { kind: "text" as const, text: picked.resetLine }] : action.turn.messages,
      choiceSetKey: picked.setKey,
      choices: picked.choices,
      followUps: picked.followUps,
    };
  }
  return {
    ...state,
    turns: [...state.turns, nextTurn].slice(-24),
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
  // Desktop version on a phone (Marco Dec 30): true only when this
  // Gon window is inside the forced desktop layout on a small screen,
  // so Everything can offer Mobile version in the same spot.
  const [forcedDesktop, setForcedDesktop] = useState(false);
  useEffect(() => {
    try {
      setForcedDesktop(
        window.screen.width <= 767 &&
          resolveViewMode(window.location.search, sessionStorage.getItem(VIEW_MODE_KEY)) === "desktop",
      );
    } catch {}
  }, []);
  function switchViewMode(mode: "desktop" | "mobile") {
    track("view_mode_changed", { mode });
    try {
      sessionStorage.setItem(VIEW_MODE_KEY, mode);
      if (mode === "mobile") sessionStorage.setItem(LOADER_RESTART_KEY, "1");
    } catch {}
    persistRef.current();
    const url = new URL(window.location.href);
    url.pathname = "/";
    url.searchParams.set("view", mode);
    window.location.assign(url.toString());
  }
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLElement>(null);
  const scrollSaveFrame = useRef(0);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  const turnCount = useRef(1);
  const lastTopic = useRef<string | undefined>(undefined);
  const askedCountsRef = useRef<Map<string, number>>(new Map());
  const [aiStatus, setAiStatus] = useState<OnDeviceStatus>("unavailable");
  const [aiProgress, setAiProgress] = useState<number | null>(null);
  // Smarter answers is optional (Marco Dec 31): exit button, and it
  // auto-hides after the first 5 seconds so nobody feels obligated.
  const [aiChipVisible, setAiChipVisible] = useState(false);
  const latestRef = useRef({ state, text });
  latestRef.current = { state, text };
  const restoredPendingRef = useRef<string | null>(null);

  // Flush synchronously before any navigation can unmount Gon: link
  // clicks (capture phase, before Next/router or the browser acts),
  // pagehide, tab hide, and every state/draft change below. A turn
  // Gon was still typing is saved as pending with its prompt, so the
  // answer is finished on return instead of the turn vanishing.
  function persistConversation() {
    const { state: current, text: draft } = latestRef.current;
    if (!current.ready) return;
    try {
      const prev = JSON.parse(sessionStorage.getItem(transcriptKey) || "{}");
      sessionStorage.setItem(transcriptKey, JSON.stringify({
        turns: current.turns.slice(-24).map((turn) =>
          turn.typing ? { ...turn, typing: false, pending: true } : turn,
        ),
        scrollTop: scrollRef.current?.scrollTop ?? prev.scrollTop ?? 0,
        draft,
        lastTopic: lastTopic.current,
        audience: current.audience,
        lastProject: current.lastProject,
        lastSeen: current.lastSeen,
      }));
    } catch {}
  }
  const persistRef = useRef(persistConversation);
  persistRef.current = persistConversation;

  useEffect(() => {
    const flush = () => persistRef.current();
    const onVisibility = () => { if (document.visibilityState === "hidden") flush(); };
    const onClick = (event: globalThis.MouseEvent) => {
      if ((event.target as HTMLElement | null)?.closest?.("a[href]")) flush();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  // Sync AI chip visibility to root attribute so mobile consent banner clears it.
  useEffect(() => {
    const showAiChip = aiChipVisible && (aiStatus === "downloadable" || aiStatus === "downloading");
    if (showAiChip) {
      document.documentElement.dataset.gonAiChip = "1";
    } else {
      delete document.documentElement.dataset.gonAiChip;
    }
    return () => {
      delete document.documentElement.dataset.gonAiChip;
    };
  }, [aiStatus, aiChipVisible]);

  // Show the optional smarter-answers offer for 5 seconds, then hide
  // it. Dismissing with the exit button keeps it gone for the tab.
  // While downloading it stays visible so progress is never hidden.
  useEffect(() => {
    if (aiStatus === "downloading") { setAiChipVisible(true); return; }
    if (aiStatus !== "downloadable") { setAiChipVisible(false); return; }
    try {
      if (sessionStorage.getItem("gon-smart-answers-dismissed-v1") === "1") return;
    } catch {}
    setAiChipVisible(true);
    const t = window.setTimeout(() => setAiChipVisible(false), 5000);
    return () => window.clearTimeout(t);
  }, [aiStatus]);

  function dismissAiChip() {
    setAiChipVisible(false);
    try { sessionStorage.setItem("gon-smart-answers-dismissed-v1", "1"); } catch {}
  }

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

  const restoreScrollRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(transcriptKey) || "null");
      if (saved && Array.isArray(saved.turns) && saved.turns.length > 0 &&
          (saved.turns.length > 1 || saved.draft) &&
          saved.turns.every((t: TranscriptTurn) => Array.isArray(t.messages) && Array.isArray(t.choices))) {
        turnCount.current = saved.turns.length + 1;
        restoreScrollRef.current = typeof saved.scrollTop === "number" ? saved.scrollTop : null;
        if (typeof saved.draft === "string") setText(saved.draft);
        if (typeof saved.lastTopic === "string") lastTopic.current = saved.lastTopic;
        dispatch({ type: "load", state: {
          turns: saved.turns,
          audience: typeof saved.audience === "string" ? saved.audience : undefined,
          lastProject: typeof saved.lastProject === "string" ? saved.lastProject : undefined,
          lastSeen: typeof saved.lastSeen === "string" ? saved.lastSeen : undefined,
        } });
        // Finish an answer Gon was typing when the visitor navigated away.
        const pending: TranscriptTurn | undefined = [...saved.turns].reverse().find((t: TranscriptTurn) => t.pending);
        if (pending && restoredPendingRef.current !== pending.key) {
          restoredPendingRef.current = pending.key;
          const finish = (answer: GonAnswer) => dispatch({
            type: "resolve", key: pending.key, answer, mobile: !desktopFrame,
          });
          if (pending.nodeId && pending.topic === pending.nodeId && conversation[pending.nodeId]) {
            const node = conversation[pending.nodeId];
            window.setTimeout(() => finish({
              nodeId: pending.nodeId, topic: pending.topic,
              messages: node.messages, choices: node.choices,
              followUps: node.followUps, showResume: pending.nodeId === "resume",
            }), 350);
          } else if (pending.userPrompt) {
            void loadGonMatcher().then(({ matchGonQueryWithState }) => {
              const answer = matchGonQueryWithState(pending.userPrompt!, lastTopic.current, {
                turnIndex: turnCount.current, repeatCount: 0,
              });
              window.setTimeout(() => finish(answer), 350);
            });
          }
        }
        track("chat_start");
        return;
      }
    } catch {}
    const visitor = readVisitor();
    const greeting = returningGreeting(visitor);
    const startTurn: TranscriptTurn = greeting
      ? {
          key: "returning",
          nodeId: "returning",
          messages: greeting.messages.map((text) => ({ kind: "text" as const, text })),
          choices: greeting.choices,
        }
      : turnFromNode("start", "start");
    // A returning greeting keeps its own 3 relevant choices; the
    // suggestion picker would reset them to the first-visit set.
    const picked = greeting
      ? { choices: greeting.choices, followUps: undefined, setKey: "returning" }
      : pickTurnChoices({
          nodeId: startTurn.nodeId,
          baseChoices: startTurn.choices,
          baseFollowUps: startTurn.followUps,
          turnIndex: 0,
          mobile: !desktopFrame,
        });
    dispatch({
      type: "load",
      state: {
        turns: [{ ...startTurn, choices: picked.choices, followUps: picked.followUps, choiceSetKey: picked.setKey }],
      },
    });
    rememberVisitor({});
    track("chat_start");
  }, [desktopFrame]);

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
    persistRef.current();
  }, [state, text]);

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
    const container = scrollRef.current;
    if (!container) return;
    if (restoreScrollRef.current !== null) {
      const top = restoreScrollRef.current;
      restoreScrollRef.current = null;
      requestAnimationFrame(() => container.scrollTo({ top, behavior: "auto" }));
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        container.scrollTo({
          top: state.turns.length <= 1 ? 0 : container.scrollHeight,
          behavior: reduced || state.turns.length <= 1 ? "auto" : "smooth",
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
        mobile: !desktopFrame,
        turn: {
          key: id,
          userPrompt,
          nodeId: answer.nodeId,
          topic: answer.topic,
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
      mobile: !desktopFrame,
      turn: { key: id, userPrompt, typing: true, nodeId: answer.nodeId, topic: answer.topic, messages: [], choices: [] },
    });
    window.setTimeout(() => {
      dispatch({ type: "resolve", key: id, answer, mobile: !desktopFrame });
      if (answer.nodeId) history.replaceState(null, "", `#${answer.nodeId}`);
    }, delay);
  }

  function visit(next: NodeId, userPrompt?: string) {
    if (next === "resume" && onOpenResume) onOpenResume();
    const node = conversation[next] ?? conversation.contact;
    const messages = node.messages;
    pushAnswer(
      userPrompt,
      {
        nodeId: next,
        topic: next,
        messages,
        choices: node.choices,
        followUps: node.followUps,
        showResume: next === "resume",
        openResumeWindow: next === "resume",
      },
      userPrompt ? 520 : 0,
    );
    rememberVisitor({
      lastTopic: next,
      serviceDoor: (SERVICE_DOORS as string[]).includes(next) ? next : undefined,
    });
    track("gon_chip_click", { chip_id: next });
    if (next === "resume") track("resume_view");
    if (/pricing/i.test(next)) track("pricing_view");
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    const normalized = trimmed.toLowerCase().replace(/\s+/g, " ");
    const repeatCount = askedCountsRef.current.get(normalized) ?? 0;
    askedCountsRef.current.set(normalized, repeatCount + 1);
    const { matchGonQueryWithState } = await loadGonMatcher();
    const answer = matchGonQueryWithState(trimmed, lastTopic.current, {
      turnIndex: turnCount.current,
      repeatCount,
    });
    if (answer.topic) {
      lastTopic.current = answer.topic;
      rememberVisitor({
        lastTopic: answer.topic,
        serviceDoor: (SERVICE_DOORS as string[]).includes(answer.topic) ? answer.topic : undefined,
      });
    }
    pushAnswer(trimmed, answer, 680);
    // Topic only, never the typed question text.
    trackGonQuestion(answer.topic ?? answer.nodeId ?? "custom_query");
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
    [desktopFrame ? "All projects" : "Projects", "work"],
    [desktopFrame ? "About Marco" : "About", "about"],
    ["Marco's resume", "resume"],
    [desktopFrame ? "Message Marco" : "Message", "contact"],
    ["What does it cost?", pricingNodeId],
  ];

  const displayTurns = desktopFrame ? state.turns : state.turns.map(mobileTurn);

  const latestTurn = displayTurns[displayTurns.length - 1];

  function focusComposerFromBox(event: PointerEvent<HTMLFormElement> | MouseEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest("button") || target === composerInputRef.current) return;
    if (event.type === "pointerdown") event.preventDefault();
    composerInputRef.current?.focus();
  }

  const announcement = latestTurn?.typing
    ? "Gon is typing"
    : (latestTurn?.messages
        .filter((message): message is Extract<Message, { kind: "text" }> => message.kind === "text")
        .map((message) => message.text)
        .join(" ") ?? "");

  return (
    <div className={`gon-chat relative flex h-full min-h-0 flex-col overflow-hidden ${desktopFrame ? "" : "mesh"}`}>
      <header className="gon-header flex shrink-0 items-center justify-between border-b">
        <div className="gon-header-brand">
          <GonAvatar />
          <div className="gon-header-title">
            {desktopFrame ? (
              <strong className="block text-sm font-semibold leading-tight">Gon</strong>
            ) : (
              <h1 className="block text-sm font-semibold leading-snug">Gon</h1>
            )}
            <span className="gon-header-sub block whitespace-nowrap text-xs text-[var(--app-muted)]">
              {desktopFrame ? "Online · portfolio answers only" : "Serrano Signal · Remote"}
            </span>
          </div>
        </div>
        <div className="gon-header-actions">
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
        onScroll={(e) => {
          // Perf (Marco Dec 31): never serialize to sessionStorage on
          // every scroll event; that synchronous write jittered Chrome,
          // Firefox, and Safari. Coalesce to one write per frame.
          const top = e.currentTarget.scrollTop;
          if (scrollSaveFrame.current) return;
          scrollSaveFrame.current = requestAnimationFrame(() => {
            scrollSaveFrame.current = 0;
            try {
              const prev = JSON.parse(sessionStorage.getItem(transcriptKey) || "{}");
              if (Array.isArray(prev.turns)) {
                sessionStorage.setItem(transcriptKey, JSON.stringify({ ...prev, scrollTop: top }));
              }
            } catch {}
          });
        }}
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
                      {...(message.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      className="bubble incoming inline-flex min-h-11 items-center font-semibold underline"
                    >
                      {message.label}
                    </a>
                  );
                if (message.kind === "projectList")
                  return (
                    <div key={i} className="gon-project-list" aria-label="Projects">
                      {message.slugs.map((slug) => {
                        const item = getProject(slug)!;
                        return (
                          <button type="button" key={slug} className="gon-project-row" onClick={() => visit(slug, item.title)}>
                            <span className="gon-project-row-text">
                              <strong>{item.title}</strong>
                              <small>{item.metric}</small>
                            </span>
                            <span aria-hidden="true">›</span>
                          </button>
                        );
                      })}
                    </div>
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
                <div className="choice-sheet mt-2">
                  {turn.choices.map((choice) =>
                    choice.href ? (
                      <a key={choice.label} href={choice.href} className="choice-row flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium">
                        <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                        <span className="shrink-0" aria-hidden="true">›</span>
                      </a>
                    ) : (
                      <button type="button" key={choice.label} onClick={() => choice.next && visit(choice.next, choice.label)} className="choice-row flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium">
                        <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                        <span className="shrink-0" aria-hidden="true">›</span>
                      </button>
                    ),
                  )}
                  {turn.followUps?.map((choice) =>
                    choice.href ? (
                      <a key={choice.label} href={choice.href} className="choice-row flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-[var(--app-muted)]">
                        <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                        <span className="shrink-0" aria-hidden="true">›</span>
                      </a>
                    ) : (
                      <button type="button" key={choice.label} onClick={() => choice.next && visit(choice.next, choice.label)} className="choice-row flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-[var(--app-muted)]">
                        <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{choice.label}</span>
                        <span className="shrink-0" aria-hidden="true">›</span>
                      </button>
                    ),
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
        <div id="latest" aria-hidden="true" />
      </section>

      <footer className="composer-dock safe-bottom shrink-0 border-t px-3 py-3">
        <div className="chat-column mx-auto">
          {aiChipVisible && (aiStatus === "downloadable" || aiStatus === "downloading") ? (
            <div className="smart-answers-offer flex flex-col items-start gap-1 pb-2">
              <button
                type="button"
                disabled={aiStatus === "downloading"}
                onClick={enableAi}
                className="suggest-chip"
                aria-label="Optional smarter answers on this device. Downloads once, stays on your device, free. Gon works fine without it."
              >
                {aiStatus === "downloading"
                  ? `Turning on smarter answers${aiProgress !== null ? ` ${aiProgress}%` : "..."}`
                  : "Smarter answers on this device (optional)"}
              </button>
              {aiStatus === "downloadable" ? (
                <button type="button" className="smart-answers-exit" aria-label="Dismiss smarter answers offer" onClick={dismissAiChip}>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}
              <p className="px-1 text-[11px] text-[var(--app-muted)]">Optional. Downloads once, stays on your device, free. Gon works fine without it.</p>
            </div>
          ) : null}
          <form
            onSubmit={send}
            onPointerDown={focusComposerFromBox}
            onClick={focusComposerFromBox}
            className="composer-bar flex gap-2 p-1.5"
          >
            <label className="sr-only" htmlFor="composer">
              {uiCopy.composerPlaceholder}
            </label>
            <input
              ref={composerInputRef}
              id="composer"
              maxLength={500}
              value={text}
              onFocus={() => void loadGonMatcher()}
              onChange={(e) => setText(e.target.value)}
              placeholder={desktopFrame ? uiCopy.composerPlaceholder : "Ask Gon"}
              className="composer-input min-w-0 flex-1 rounded-full border-0 bg-transparent px-3.5"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              aria-label={uiCopy.send}
              className={`lime-chip-btn gon-send-btn disabled:cursor-not-allowed ${text.trim() ? "is-ready" : ""}`}
            >
              <svg className="gon-send-plane" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                <path
                  d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8 21 3Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{uiCopy.send}</span>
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

            <p className="everything-label">All projects</p>
            <div className="everything-group mb-4">
              {projects.map((item) => (
                <button
                  type="button"
                  key={item.slug}
                  onClick={() => {
                    setMenu(false);
                    visit(item.slug, item.title);
                  }}
                  className="everything-row"
                >
                  <span>{item.title}</span>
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
              {(!desktopFrame || forcedDesktop) && (
                <button
                  type="button"
                  className="everything-row"
                  onClick={() => switchViewMode(forcedDesktop ? "mobile" : "desktop")}
                >
                  <span>{forcedDesktop ? "Mobile version" : "Desktop version"}</span>
                  <span aria-hidden="true">{forcedDesktop ? "Return ›" : "View ›"}</span>
                </button>
              )}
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

// Optional on-device LLM enhancement via the Chrome Prompt API
// (Gemini Nano). Zero cost: the model runs on the visitor's device.
// Rules: availability() check only on load, never trigger a download
// without an explicit tap, compose only from retrieved facts, validate
// every price/contact detail in the output, fall back silently.

type LanguageModelSession = {
  prompt: (input: string, options?: { signal?: AbortSignal }) => Promise<string>;
  promptStreaming?: (input: string, options?: { signal?: AbortSignal }) => AsyncIterable<string>;
  destroy?: () => void;
};

type LanguageModelLanguageOptions = {
  expectedInputs?: { type: string; languages: string[] }[];
  expectedOutputs?: { type: string; languages: string[] }[];
};

const ENGLISH: LanguageModelLanguageOptions = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }],
};

type LanguageModelApi = {
  availability: (options?: LanguageModelLanguageOptions) => Promise<string>;
  create: (options?: LanguageModelLanguageOptions & {
    initialPrompts?: { role: string; content: string }[];
    monitor?: (m: { addEventListener: (type: string, cb: (e: { loaded: number }) => void) => void }) => void;
  }) => Promise<LanguageModelSession>;
};

export type OnDeviceStatus = "unavailable" | "downloadable" | "downloading" | "available" | "enabled";

function api(): LanguageModelApi | null {
  if (typeof window === "undefined") return null;
  const lm = (window as unknown as { LanguageModel?: LanguageModelApi }).LanguageModel;
  return lm && typeof lm.availability === "function" ? lm : null;
}

/** Check only. Never creates a session or starts a download. */
export async function checkOnDevice(): Promise<OnDeviceStatus> {
  const lm = api();
  if (!lm) return "unavailable";
  try {
    const state = await lm.availability(ENGLISH);
    if (state === "available") return "available";
    if (state === "downloadable") return "downloadable";
    if (state === "downloading") return "downloading";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

let sessionPromise: Promise<LanguageModelSession> | null = null;

/** Create the session. Call only from an explicit user tap, or when
 *  availability already reported "available" (model already on device). */
export function enableOnDevice(onProgress?: (loaded: number) => void): Promise<boolean> {
  const lm = api();
  if (!lm) return Promise.resolve(false);
  if (!sessionPromise) {
    sessionPromise = lm.create({
      ...ENGLISH,
      initialPrompts: [
        {
          role: "system",
          content:
            "You are Gon, the guide on Marco Serrano's portfolio. Answer only from the facts provided in each prompt. English-dub Gon voice: bright, earnest, curious, and direct. Use LACE every answer: listen to the question, acknowledge it warmly, clarify the simple point, then express the facts. Short paragraphs. Never say Yo as a greeting; introduction is Hey, I'm Gon! Never use em dashes. Copy every price, timeline, email, and link exactly as written in the facts. Never invent testimonials, clients, results, or services. If the facts do not answer the question, say so plainly and suggest sending Marco a brief.",
        },
      ],
      monitor: onProgress
        ? (m) => m.addEventListener("downloadprogress", (e) => onProgress(e.loaded))
        : undefined,
    });
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise.then(
    () => true,
    () => false,
  );
}

const MONEY = /\$[\d,]+(?:\.\d+)?/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/** Reject model output that invents prices or contact details. */
export function validateGrounded(output: string, facts: string): string | null {
  const clean = output.replace(/\u2014/g, ", ").trim();
  if (!clean || clean.length > 1600) return null;
  for (const amount of clean.match(MONEY) ?? []) {
    if (!facts.includes(amount)) return null;
  }
  for (const email of clean.match(EMAIL) ?? []) {
    if (!facts.toLowerCase().includes(email.toLowerCase())) return null;
  }
  return clean;
}

/**
 * Rephrase the retrieval answer grounded in facts. Streams partial text
 * via onPartial when the browser supports it. Returns null on any
 * failure, timeout, or validation miss so callers keep the retrieval
 * answer untouched.
 */
export async function enhanceOnDevice(
  question: string,
  facts: string,
  onPartial?: (text: string) => void,
  timeoutMs = 9000,
): Promise<string | null> {
  if (!sessionPromise) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const session = await sessionPromise;
    const prompt = `Facts:\n${facts}\n\nVisitor question: ${question}\n\nAnswer the question using only the facts above, in your own words, keeping every price and detail exact.`;
    let output = "";
    if (session.promptStreaming && onPartial) {
      for await (const chunk of session.promptStreaming(prompt, { signal: controller.signal })) {
        output += chunk;
        const partial = validateGrounded(output, facts);
        if (partial) onPartial(partial);
      }
    } else {
      output = await session.prompt(prompt, { signal: controller.signal });
    }
    return validateGrounded(output, facts);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

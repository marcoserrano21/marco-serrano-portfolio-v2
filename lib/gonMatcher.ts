import { conversation } from "@/content/conversation";
import type { GonAnswer } from "@/content/gonKnowledge";
import { composeGonAnswer } from "./gonCompose.mjs";
import { gonCorpus } from "./gonCorpus";

export type { GonAnswer };
export type GonComposeOptions = {
  turnIndex?: number;
  repeatCount?: number;
};

// All typed questions flow through the dynamic retrieval composer:
// intent & entity extraction -> BM25 retrieval (lib/gonBrain.mjs over
// lib/gonCorpus.ts) -> deterministic varied phrasing -> follow-up chips.
// Prices, timelines, and personal facts stay grounded in corpus sources only.
export function matchGonQuery(raw: string, contextTopic?: string): GonAnswer {
  const text = raw.trim();
  if (!text) {
    const start = conversation.start;
    return {
      nodeId: "start",
      messages: start.messages,
      choices: start.choices,
      followUps: start.followUps,
      topic: "greeting",
      groundedFacts: start.messages
        .filter((m): m is Extract<typeof m, { kind: "text" }> => m.kind === "text")
        .map((m) => m.text)
        .join("\n"),
    };
  }
  return composeGonAnswer(text, gonCorpus, contextTopic) as GonAnswer;
}

export function matchGonQueryWithState(
  raw: string,
  contextTopic?: string,
  options?: GonComposeOptions,
): GonAnswer {
  const text = raw.trim();
  if (!text) return matchGonQuery(raw, contextTopic);
  return composeGonAnswer(text, gonCorpus, contextTopic, options) as GonAnswer;
}

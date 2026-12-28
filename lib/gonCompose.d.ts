import type { GonAnswer } from "@/content/gonKnowledge";
import type { GonChunk } from "./gonBrain";

export type GonQuerySignals = {
  text: string;
  facets: string[];
  corrections: { from: string; to: string }[];
  tokens: string[];
  boostIds: string[];
  boostTopics: string[];
  actions: {
    theme: boolean;
    resume: boolean;
    contactForm: boolean;
    book: boolean;
    email: boolean;
    teardown: boolean;
    coursework: boolean;
  };
  followUpContext?: string;
};

export type GonComposeOptions = {
  turnIndex?: number;
  repeatCount?: number;
};

export function extractQuerySignals(raw: string, contextTopic?: string): GonQuerySignals;

export function composeGonAnswer(
  raw: string,
  corpus: GonChunk[],
  contextTopic?: string,
  options?: GonComposeOptions,
): GonAnswer;

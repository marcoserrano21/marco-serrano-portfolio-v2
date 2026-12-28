export type GonChunk = {
  id: string;
  topic: string;
  title: string;
  text: string;
  keywords?: string[];
  facets?: string[];
  slug?: string;
  href?: string;
  hrefLabel?: string;
  standalone?: boolean;
};

export type GonBrainContext = {
  topic?: string;
  boostTopics?: string[];
  boostIds?: string[];
};

export type GonBrainAnswer = {
  unknown: boolean;
  text: string;
  chunks: GonChunk[];
  topic?: string;
  facets: string[];
  corrections: { from: string; to: string }[];
  closest: string[];
};

export const FACETS: Record<string, string[]>;
export function stem(word: string): string;
export function tokenize(text: string): string[];
export function expandQuery(raw: string): {
  tokens: string[];
  weighted: Map<string, number>;
  corrections: { from: string; to: string }[];
};
export function detectFacets(raw: string): string[];
export function rankChunks(
  raw: string,
  chunks: GonChunk[],
  contextTopic?: string,
  options?: { boostTopics?: string[]; boostIds?: string[] },
): { chunk: GonChunk; score: number }[];
export function answerQuery(
  raw: string,
  chunks: GonChunk[],
  context?: GonBrainContext,
): GonBrainAnswer;

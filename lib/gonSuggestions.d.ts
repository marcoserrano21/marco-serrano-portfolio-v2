import type { Choice, NodeId } from "@/content/conversation";

export type TurnChoicesInput = {
  topic?: string;
  nodeId?: NodeId;
  baseChoices?: Choice[];
  baseFollowUps?: Choice[];
  visitedNodes?: string[];
  previousChoiceSetKey?: string;
  turnIndex?: number;
  mobile?: boolean;
};

export type TurnChoicesResult = {
  choices: Choice[];
  followUps?: Choice[];
  setKey: string;
  reset?: boolean;
  resetLine?: string;
};

export type ComposerChipsInput = {
  activeChoices?: Choice[];
  activeFollowUps?: Choice[];
  visitedNodes?: string[];
  currentNodeId?: NodeId;
  currentTopic?: string;
  previousChipSetKey?: string;
  turnIndex?: number;
  maxChips?: number;
};

export type ComposerChip = {
  label: string;
  next: NodeId;
};

export type ComposerChipsResult = {
  chips: ComposerChip[];
  setKey: string;
};

export function normalizeChoiceLabel(label: string): string;
export function choiceSetKey(choices: { next?: string }[]): string;
export function pickTurnChoices(input?: TurnChoicesInput): TurnChoicesResult;
export function pickComposerChips(input?: ComposerChipsInput): ComposerChipsResult;

export const GON_ORIGINAL_CHOICES: Choice[];
export const GON_SCRIPTED_CHOICES: Record<string, Choice[]>;
export const GON_RESET_LINE: string;
export function gonFlowChoices(nodeId: string, depth?: number): { choices: Choice[]; reset: boolean; resetLine?: string } | null;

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

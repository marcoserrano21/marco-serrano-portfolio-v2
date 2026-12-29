import type { Choice } from "@/content/conversation";

export type ServiceDoor = "websites" | "marketing" | "analytics";

export type VisitorState = {
  v: 1;
  visited: boolean;
  lastTopic?: string;
  serviceDoor?: ServiceDoor;
};

export type ReturningGreeting = {
  messages: string[];
  choices: Choice[];
};

export const VISITOR_STORAGE_KEY: string;
export const SERVICE_DOORS: ServiceDoor[];
export const SERVICE_DOOR_LABELS: Record<ServiceDoor, string>;
export const SERVICE_DOOR_APPLY_PREFILL: Record<ServiceDoor, string>;
export const REMEMBERED_TOPICS: string[];
export function canPersistVisitor(
  consent: "accepted" | "declined" | null,
  privacyBlocked: boolean,
): boolean;
export function parseVisitorState(raw: string | null | undefined): VisitorState | null;
export function nextVisitorState(
  current: VisitorState | null | undefined,
  patch: { lastTopic?: string; serviceDoor?: string },
): VisitorState;
export function returningGreeting(
  state: VisitorState | null | undefined,
): ReturningGreeting | null;
export function applyPrefillForDoor(door: string | null | undefined): string | null;

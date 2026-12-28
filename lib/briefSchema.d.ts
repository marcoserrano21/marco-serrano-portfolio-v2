export type BriefStartingPoint = "discovery" | "design" | "launch" | "not-sure";

export const BRIEF_STARTING_POINTS: BriefStartingPoint[];
export const BRIEF_STARTING_POINT_LABELS: Record<BriefStartingPoint, string>;

export const BRIEF_LIMITS: {
  name: number;
  email: number;
  timeline: number;
  link: number;
  problemMin: number;
  problemMax: number;
  minFillMs: number;
  maxPayloadBytes: number;
};

export interface ValidatedBrief {
  name: string;
  email: string;
  startingPoint: BriefStartingPoint;
  startingPointLabel: string;
  timeline: string;
  link: string;
  problem: string;
  consent: true;
}

export type BriefValidationResult =
  | {
      ok: true;
      value: ValidatedBrief;
    }
  | {
      ok: false;
      status: number;
      code: string;
      field: string;
      message: string;
    };

export function validateBriefPayload(
  payload: unknown,
  opts?: { nowMs?: number; minFillMs?: number },
): BriefValidationResult;

export function formatBriefEmailText(
  data: ValidatedBrief,
  briefId: string,
  submittedAt: string,
): string;

export function formatBriefEmailHtml(
  data: ValidatedBrief,
  briefId: string,
  submittedAt: string,
): string;

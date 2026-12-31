export const PLATFORMS: string[];
export const RHYTHMS: string[];
export const WHO_OPTIONS: string[];
export const Q3_OPTIONS: string[];
export const Q4_OPTIONS: string[];
export const Q5_OPTIONS: string[];
export const Q7_OPTIONS: string[];
export const Q9_GROUPS: Array<[string, string[]]>;
export const Q9_STANDALONE: string[];
export const Q9_OPTIONS: string[];
export const Q11_WHEN: string[];
export const Q11_DECIDER: string[];
export const Q11_BUDGET: string[];
export const Q11_ACCESS: string[];
export const PREFERRED_CONTACT_OPTIONS: string[];
export const PARTS: string[];

export interface ApplicationQuestion {
  m: number;
  type: "offer" | "links" | "channels" | "journey" | "leak" | "tried" | "numbers" | "protect" | "multi" | "text" | "timing";
  q: string;
  why: string;
  placeholder: string;
  label: string;
  short: string;
  optional?: boolean;
  options?: string[];
  groups?: Array<[string, string[]]>;
  standalone?: string[];
}

export const QUESTIONS: ApplicationQuestion[];

export const LIMITS: {
  name: number;
  business: number;
  email: number;
  phone: number;
  notes: number;
  address: number;
  link: number;
  other: number;
  shortText: number;
  minFillMs: number;
  maxPayloadBytes: number;
};

export function stripControlChars(value: unknown): string;
export function looksLikeLink(value: unknown): boolean;
export function isValidEmail(raw: unknown): boolean;
export function isLegitimateEmail(raw: unknown): boolean;
export function emailDomain(raw: unknown): string;
export function extractPhoneDigits(raw: unknown): string;
export function isValidPhone(raw: unknown): boolean;

export interface ApplicationContact {
  name: string;
  business: string;
  email: string;
  phone: string;
  preferred: string;
  preferredOther: string;
  consent: boolean;
}

export interface ApplicationSocial {
  platforms: string[];
  platformOther: string;
  handle: string;
  link: string;
  rhythm: string;
}

export interface ApplicationAnswers {
  q1: { who: string; text: string; area: string };
  q2: { none: boolean; website: string; google: string; social: string; other: string; tools: string };
  q3: { picked: string[]; other: string };
  q4: { picked: string[]; text: string };
  q5: { picked: string[]; other: string; text: string };
  q6: { text: string; handler: string; reply: string };
  q7: { tracked: string[]; other: string; inquiries: string; value: string };
  q8: { text: string; constraints: string };
  q9: { picked: string[]; other: string };
  q10: string;
  q11: { when: string; decider: string; budget: string; deadline: string; access: string };
  q12: string;
}

export type ValidationResult =
  | {
      ok: true;
      value: {
        contact: ApplicationContact;
        answers: ApplicationAnswers;
        social: ApplicationSocial;
      };
    }
  | {
      ok: false;
      code: string;
      field: string;
      message: string;
      status: number;
    };

export function validateApplicationPayload(
  body: unknown,
  opts?: { nowMs?: number; minFillMs?: number },
): ValidationResult;

export function formatApplicationEmailText(
  data: { contact: ApplicationContact; answers: ApplicationAnswers; social: ApplicationSocial },
  applicationId: string,
  submittedAt: string,
): string;

export function formatApplicationEmailHtml(
  data: { contact: ApplicationContact; answers: ApplicationAnswers; social: ApplicationSocial },
  applicationId: string,
  submittedAt: string,
): string;

export function buildMailtoFallback(draft: {
  contact?: Partial<ApplicationContact>;
  summaryLines?: string[];
}): string;

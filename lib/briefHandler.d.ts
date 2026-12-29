export interface BriefEnv {
  RESEND_API_KEY?: string;
  APPLY_FROM_EMAIL?: string;
  BRIEF_TO_EMAIL?: string;
}

export interface BriefHandlerDeps {
  env?: BriefEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
  idFn?: () => string;
}

export function createBriefHandler(
  deps?: BriefHandlerDeps,
): (req: Request, runtimeEnv?: BriefEnv) => Promise<Response>;

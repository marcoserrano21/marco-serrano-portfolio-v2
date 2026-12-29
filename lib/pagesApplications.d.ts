export interface PagesApplicationsEnv {
  RESEND_API_KEY?: string;
  APPLY_FROM_EMAIL?: string;
  APPLY_TO_EMAIL?: string;
  VO_APPLICATIONS_URL?: string;
  VO_APPLICATIONS_TOKEN?: string;
}

export interface PagesApplicationsDeps {
  env?: PagesApplicationsEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
  idFn?: () => string;
  hmacHex?: (secret: string, message: string) => Promise<string> | string;
}

export function createPagesApplicationsHandler(
  deps?: PagesApplicationsDeps,
): (req: Request, runtimeEnv?: PagesApplicationsEnv) => Promise<Response>;

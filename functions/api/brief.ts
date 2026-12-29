import { createBriefHandler } from "../../lib/briefHandler.mjs";

interface BriefEnv {
  RESEND_API_KEY?: string;
  APPLY_FROM_EMAIL?: string;
  BRIEF_TO_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: BriefEnv;
}

// Keep handler instance module-scoped so the in-memory rate-limit map persists per isolate.
const handler = createBriefHandler({
  idFn: () => `brief-${crypto.randomUUID().slice(0, 12)}`,
});

export async function onRequest(context: PagesContext): Promise<Response> {
  return handler(context.request, context.env);
}

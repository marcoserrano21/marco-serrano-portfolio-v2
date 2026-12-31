import { createPagesApplicationsHandler } from "../../lib/pagesApplications.mjs";

interface PagesApplicationsEnv {
  RESEND_API_KEY?: string;
  APPLY_FROM_EMAIL?: string;
  APPLY_TO_EMAIL?: string;
  VO_APPLICATIONS_URL?: string;
  VO_APPLICATIONS_TOKEN?: string;
}

interface PagesContext {
  request: Request;
  env: PagesApplicationsEnv;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Keep handler instance module-scoped so the in-memory rate-limit map persists per isolate.
const handler = createPagesApplicationsHandler({
  hmacHex,
  idFn: () => `app-${crypto.randomUUID().slice(0, 12)}`,
  enableMxCheck: true,
});

export async function onRequest(context: PagesContext): Promise<Response> {
  return handler(context.request, context.env);
}

# Cloudflare Pages Migration Preview Runbook

Preview branch: `preview/cloudflare-migration` (base `main` at `d3d6cad`).
Status: preview build only. Do not change DNS, merge to `main`, or disconnect Netlify until Marco approves the preview deploy end to end.

## 1. Zero-Deletion Fallback Posture

- `netlify/functions/applications.mjs` and `netlify.toml` remain intact as fallback.
- The hidden Netlify Forms detection form in `app/layout.tsx` remains intact.
- `components/ContactForm.tsx` submits to `/api/brief` first, and automatically falls back to Netlify Forms (`POST /`, urlencoded) if `/api/brief` returns `404`, `405`, or `501`.
- Formspree (`NEXT_PUBLIC_FORMSPREE_ID`), direct email, and Calendly fallbacks remain unchanged.

## 2. Cloudflare Pages Project Settings

Configure the preview project connected to this repository:

| Setting | Value |
| --- | --- |
| Build command | `node scripts/decode-og.mjs && npm run build` |
| Build output directory | `out` |
| Node version env var | `NODE_VERSION = 22` |
| Wrangler config | `wrangler.toml` (`name = "marco-serrano"`, `pages_build_output_dir = "out"`, `compatibility_date = "2026-12-28"`) |

Lockfile note: `package-lock.json` is currently out of sync with `package.json`, so `npm ci` fails. Verify how Cloudflare Pages installs dependencies on the first preview deploy (use `npm install --no-audit --no-fund` in the build command if needed until the lockfile is regenerated and committed).

## 3. Environment Variables and Secrets (Dashboard Only)

Never commit secret values to git, chat, or logs. Set these in Cloudflare Pages -> Settings -> Environment variables (for both Preview and Production contexts separately):

| Variable | Type | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | Secret | Required for live delivery on `/api/applications` and `/api/brief`. If unset, both endpoints return `503 { error: "delivery_not_configured" }` honestly. |
| `VO_APPLICATIONS_TOKEN` | Secret | Optional HMAC SHA-256 signing secret matching `APPLICATIONS_INTAKE_SECRET` on the Virtual Office Worker. |
| `APPLY_FROM_EMAIL` | Plaintext var | Set in `wrangler.toml` to `apply@marco-serrano.com` (sender defaults to `Serrano Signal <apply@marco-serrano.com>` when unset). |
| `APPLY_TO_EMAIL` | Plaintext var (optional) | Defaults to `hello@serranosignal.com`. |
| `BRIEF_TO_EMAIL` | Plaintext var (optional) | Defaults to `hello@serranosignal.com`. |
| `VO_APPLICATIONS_URL` | Plaintext var | Set in `wrangler.toml` for Virtual Office intake forwarding. Non-authoritative: email delivery wins on failure with warning `queue_forwarding_failed`. |
| `NEXT_PUBLIC_FORMSPREE_ID` | Plaintext var (optional) | Public build-time var. When set, brief form uses Formspree instead of `/api/brief`. |
| `NEXT_PUBLIC_GOATCOUNTER_CODE` | Plaintext var (optional) | Public build-time var. When unset, GoatCounter script never loads. |

## 4. Endpoints Implemented as Pages Functions

- `functions/api/applications.ts` -> wraps `lib/pagesApplications.mjs`
  - Same-origin allowlist (`request origin`, `https://marco-serrano.com`, `https://www.marco-serrano.com`) -> `403 forbidden_origin`
  - `OPTIONS` -> `204`, non-`POST` -> `405`, non-JSON -> `415`, payload cap `32KB` -> `413`, invalid JSON -> `400`
  - Best-effort per-isolate rate limit via `CF-Connecting-IP` (then `x-forwarded-for`, then `client-ip`): 30s cooldown, 5 requests/hour -> `429` with `Retry-After`
  - Uses `validateApplicationPayload` from `lib/applicationSchema.mjs`
  - Sends via Resend (`https://api.resend.com/emails`) and optionally forwards HMAC SHA-256 signed payload (`x-apply-signature: t=<ts>,v1=<hex>`) using Web Crypto `crypto.subtle`
- `functions/api/brief.ts` -> wraps `lib/briefHandler.mjs` + `lib/briefSchema.mjs`
  - Same origin/method/content-type/rate-limit rules, payload cap `16KB`
  - Validates `name`, `email`, `startingPoint` enum, `timeline`, optional `link`, `problem` (10 to 500 chars), empty `botField` honeypot, `consent === true`, and `startedAt` minimum fill time of `3000ms`
  - Sends via Resend to `hello@serranosignal.com` (or `BRIEF_TO_EMAIL` override) with `reply_to` set to sender and subject `Serrano Signal brief: {label}`

## 5. Brief Form Notes

- Requires a real square consent checkbox: "I agree Marco can reply to this brief by email."
- Keeps existing Purpose text, `maxLength` caps, inline AA error alerts, and `bot-field` honeypot wired to component state.
- Sends `startedAt` from mount timestamp ref so legitimate users pass the 3s minimum fill check while instant bot posts are rejected.
- Fires `brief_submit` analytics only after server acceptance.

## 6. Preview Verification Checklist

1. Confirm all indexable routes return `200` with distinct titles and an unknown path returns a real `404`.
2. Confirm `/sitemap.xml` is XML, `/robots.txt` is text, and `/og.png` is a valid PNG.
3. Confirm security headers and `Cache-Control` rules from `public/_headers` are present (`/_next/static/*`, `/og.png`, `/favicon.svg`, `/sitemap.xml`, `/robots.txt`).
4. Confirm `POST /api/applications` and `POST /api/brief` return `503 delivery_not_configured` when `RESEND_API_KEY` is unset, and `403` for cross-origin requests.
5. With Preview secrets configured, submit one clearly labeled test brief and one test application: verify inbox arrival, `reply_to` header, Virtual Office HMAC intake (if configured), and `429` cooldown on immediate repeat.

## 7. Cutover, Rollback, and Key Rotation

1. Cutover (only after Marco approves preview): point `marco-serrano.com` DNS records to Cloudflare Pages and verify the post-merge checks within 15 minutes.
2. Rollback: switch DNS records back to Netlify's recorded targets. Netlify config, function, and static form detection remain untouched in this repo.
3. Post-migration security: after cutover is verified and Netlify no longer needs outbound mail, rotate `RESEND_API_KEY` in Resend, update the Cloudflare Pages Production secret, and trigger a fresh deploy.

Preview deployment triggered after Cloudflare GitHub installation repair on 2026-12-28.

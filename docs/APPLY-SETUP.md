# Production `/apply` Setup Guide (Marco-Only Steps, $0 Budget)

This repo ships the code on a preview branch. **No secrets are stored in git, logs, or chat.** Complete these steps in order when you are ready to turn on live email delivery and Virtual Office queueing.

---

## 1. Email Delivery: Resend Free Tier ($0)

1. Sign up at Resend (free tier: 3,000 emails/month, 100/day, $0).
2. Add and verify your sending domain (recommended: `marco-serrano.com` so the applicant-facing surface never references the private studio domain):
   - Add the SPF, DKIM, and optional DMARC DNS records Resend provides inside your DNS panel (Cloudflare).
   - Wait until Resend shows status **Verified**.
3. Create a sending-only API key in Resend.
4. Note on **Cloudflare Email Routing** ($0):
   - Cloudflare Email Routing handles **inbound** mail forwarding (e.g. `hello@serranosignal.com` to your inbox).
   - It does **not** send outbound API email from Netlify Functions, so Resend (free tier) handles outbound delivery to `hello@serranosignal.com` with `reply_to` set to the applicant's email.

---

## 2. Netlify Environment Variables (Portfolio Site)

In Netlify Dashboard -> Site configuration -> Environment variables, add per context (keep Deploy Previews separate from Production if desired):

| Variable | Required | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes (for live email) | Your Resend API key (`re_...`). If unset, `/api/applications` returns `503 { error: "delivery_not_configured" }` honestly. |
| `APPLY_FROM_EMAIL` | Recommended | Verified sender, e.g. `Serrano Signal <apply@marco-serrano.com>`. Defaults to `Serrano Signal <apply@marco-serrano.com>`. |
| `APPLY_TO_EMAIL` | Optional | Defaults to `hello@serranosignal.com`. |
| `VO_APPLICATIONS_URL` | Optional | Full URL to Virtual Office intake endpoint: `https://<your-vo-host>/api/applications/intake`. |
| `VO_APPLICATIONS_TOKEN` | Optional | Shared HMAC SHA-256 secret matching `APPLICATIONS_INTAKE_SECRET` on the Virtual Office Worker. |

After saving env vars, trigger a fresh deploy for that context so the Netlify Function picks them up.

> **Rate limit note:** `netlify/functions/applications.mjs` enforces a best-effort in-memory per-IP cooldown (30 seconds) and rolling cap (5 submissions per IP per hour) per warm isolate. Serverless cold starts and multiple regions do not share memory. If abuse ever appears later, add a persistent store (e.g. Netlify Blobs or Cloudflare Turnstile/KV) as a follow-up.

---

## 3. Virtual Office Worker Secret

Generate a strong random secret (32+ bytes) in your private terminal, never in chat or git:

```bash
openssl rand -base64 36
```

Set it on the Virtual Office Worker:

```bash
npx wrangler secret put APPLICATIONS_INTAKE_SECRET
```

Paste the **exact same value** into Netlify's `VO_APPLICATIONS_TOKEN` env var (along with `VO_APPLICATIONS_URL`).

Until `APPLICATIONS_INTAKE_SECRET` is set, Virtual Office `POST /api/applications/intake` answers `503 { configured: false, error: "applications_intake_not_configured" }` and accepts nothing unsigned.

Email delivery via Resend is authoritative: if Virtual Office forwarding fails, the applicant still gets `200 { ok: true, id, warnings: ["queue_forwarding_failed"] }` so no valid lead is lost.

---

## 4. Known Stripe Status (Flagged, No Spend)

- **Stripe webhook:** Active in Stripe, **but `STRIPE_WEBHOOK_SECRET` is not yet set in the Virtual Office Worker**. Until Marco runs `wrangler secret put STRIPE_WEBHOOK_SECRET`, `/api/stripe/webhook` returns `503` honestly.
- **Payout bank account:** Pending Marco adding his bank details directly in the Stripe Dashboard before accepting live payouts.
- **Test invoice:** A test invoice already exists in Stripe for verification. Verify end-to-end with test mode only until payout bank + webhook secret are confirmed.

---

## 5. Pre-Launch Smoke Test (After Approval & Deploy)

1. Open `/apply/` on mobile (390px) and desktop (1440px), light and dark themes.
2. Submit one clearly labeled test application (e.g. `Test Owner`).
3. Verify:
   - Email arrives at `hello@serranosignal.com` with Reply-To set to the applicant email.
   - Application appears in Virtual Office -> Messages -> Applications (if VO forwarding env vars are set).
   - Submitting again within 30 seconds from the same IP returns `429 rate_limited`.
   - Zero console errors and zero `serranosignal.com` links on `/apply/` (except `hello@serranosignal.com`).

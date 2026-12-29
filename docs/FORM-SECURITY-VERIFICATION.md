# Form spam and rate-limit verification (P2, Dec 29 2026)

Verified against code and local labeled TEST payloads only. No real
production application or email was submitted for this check.

## Apply form: POST /api/applications

Server: `functions/api/applications.ts` calling
`lib/pagesApplications.mjs`, validating with
`lib/applicationSchema.mjs`. Netlify fallback handler in
`netlify/functions/applications.mjs` shares the same schema.

| Protection | Verified value |
| --- | --- |
| Name max | 80 chars, client `maxLength` and server |
| Email | 254 max, format and domain labels checked server side |
| Phone | 20 chars max, 10 to 15 digits, all-identical digits rejected, ascending and descending sequences rejected, fictional 555-0100 to 555-0199 range rejected |
| Notes and long answers | 500 chars max |
| Address or service area | 200 chars max |
| Links | 200 chars max, shape checked |
| Honeypot | `hp` field must be empty, else `invalid_submission` |
| Minimum fill time | 8 seconds server side, else `too_fast` |
| Submit cooldown | Server per-IP 30 seconds, max 5 per hour, 429 with Retry-After. Client adds a 5 second pause after a failed attempt and a one-in-flight guard (P2) |
| Payload cap | 32,768 bytes, 413 over |
| Origin | Same origin or marco-serrano.com only, else 403 |
| Content type | JSON only, else 415 |
| Consent | Required true, Purpose text kept on the contact screen |
| Errors | Field errors render with `role="alert"`, focus moves to the first invalid field |

## Brief form: POST /api/brief

Server: `functions/api/brief.ts` calling `lib/briefHandler.mjs`,
validating with `lib/briefSchema.mjs`. Client: `components/ContactForm.tsx`.

| Protection | Verified value |
| --- | --- |
| Name max | 80 chars, client and server |
| Email | 254 max, same validator as Apply |
| Problem (notes) | 10 to 500 chars |
| Link | 254 max (URLs legitimately run long), shape checked |
| Timeline | 80 chars max |
| Starting point | Allowlist: discovery, design, launch, not-sure |
| Honeypot | `botField` must be empty, else `invalid_submission` |
| Minimum fill time | 3 seconds server side, else `too_fast` |
| Submit cooldown | Server per-IP 30 seconds, max 5 per hour, 429 with Retry-After. Client adds a one-in-flight guard and a 30 second cooldown after success (P2) |
| Payload cap | 16,384 bytes, 413 over |
| Origin and content type | Same rules as Apply |
| Consent | Required true, Purpose line kept under the consent checkbox |
| Errors | Per-field `role="alert"` errors, focus to first invalid field |

## Known limits, stated plainly

- Rate limiting is in-memory per warm Cloudflare isolate. It blunts
  bursts from one connection; it is not a distributed WAF. Cloudflare
  rate-limiting rules are a Marco-approved dashboard change if spam
  ever shows up in the inbox.
- Minimum fill time trusts a client-sent start timestamp, bounded by
  the server clock check. It stops naive bots, not patient ones. The
  honeypot, allowlists, caps, and cooldown carry the rest.
- No CAPTCHA by design: it would tax real applicants. Revisit only
  with real spam evidence and Marco approval.

## Dead code flag: content/gonKnowledge.ts (no deletion)

Flag only, per P2 scope. Nothing was deleted. Marco must name the file
before any deletion.

Verified Dec 29 2026: the only imports of `content/gonKnowledge.ts`
are type-only (`import type { GonAnswer }` in `lib/gonMatcher.ts` and
`lib/gonCompose.d.ts`). Its 27 runtime exports (answer builders,
`gonFacts`) have no runtime importers in app, components, lib, or
content; Gon answers now come from `content/conversation.ts` and the
matcher corpus. Tests still read the file for voice and fact checks.

Safe removal path when Marco names it: move the `GonAnswer` type to
`lib/gonMatcher.ts` or a types file, update the two type imports and
the tests that read the file, then delete `content/gonKnowledge.ts`
in the same change. Until then it stays, untouched by P2.

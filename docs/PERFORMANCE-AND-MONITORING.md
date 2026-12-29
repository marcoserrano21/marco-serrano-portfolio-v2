# Performance budgets and monitoring plan (P2, Dec 29 2026)

## Performance budget check

Repeatable, $0, Node built-ins only:

```bash
node scripts/decode-og.mjs && npm run build && npm run perf
```

`scripts/perf-budget.mjs` measures the static export in `out/` and exits
nonzero when a budget is exceeded. Measured on the P2 build, Dec 29 2026
(lab/build numbers only, this machine):

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Home HTML | 44,820 B | 56,000 B |
| Apply HTML | 18,652 B | 24,000 B |
| Total JS, gzip | 374,860 B | 420,000 B |
| Total CSS, gzip | 26,322 B | 33,000 B |
| Largest chunk, gzip | 68,728 B | 85,000 B |
| Largest image (apply coffee photo) | 274,468 B | 340,000 B |
| og.png | 30,527 B | 40,000 B |
| Static export total | 6,874,989 B, 208 files | report only |

Next build route sizes, same build: home First Load JS 141 kB,
/apply 123 kB, shared 103 kB.

### Core Web Vitals: field data unavailable

No field data source is wired, and traffic is near zero, so real-visitor
LCP, INP, and CLS cannot be reported honestly yet. Nothing here invents
them. Once traffic exists, read field data from, in order:

1. Google Search Console Core Web Vitals report (free, already the SEO
   surface; needs enough Chrome traffic to populate).
2. PageSpeed Insights field section for marco-serrano.com (free, same
   CrUX data; lab section is a lab run, label it as lab).
3. GA4 web vitals events only if Marco approves adding them behind the
   existing consent gate. Not added in P2.

Targets when field data exists: LCP under 2.5s, INP under 200ms, CLS
under 0.1 at the 75th percentile. Until then the budget script above is
the regression guard, run before any merge that touches bundles,
images, or fonts.

## Uptime and error monitoring plan (no signup yet)

Nothing in this section is set up. Marco approves before any signup,
key, or spend. $0 and free tiers only.

### What to monitor

| Check | URL or signal | Healthy means |
| --- | --- | --- |
| Home | https://marco-serrano.com/ | HTTP 200, page contains Marco Serrano |
| Apply | https://marco-serrano.com/apply/ | HTTP 200, page contains the application heading |
| Promise | https://marco-serrano.com/promise/ | HTTP 200 |
| Form function | POST /api/applications and /api/brief | Never probed with fake submissions. Watch status codes instead: a spike of 502 or 503 means delivery is broken; 429 means rate limiting is working |
| TLS and domain | marco-serrano.com certificate | Valid, more than 14 days left |
| Deploy freshness | Cloudflare Pages latest deployment | Production commit matches merged main |

### $0 options, in preference order

1. Cloudflare built-ins first: Pages deployment notifications and
   Cloudflare Analytics / health checks if the current plan includes
   them at $0. Marco confirms in the dashboard; no new account.
2. UptimeRobot free tier or Better Stack free tier for HTTP checks on
   home and /apply/ every 5 minutes, email alerts only. One provider,
   not both. Marco creates the account; Iggy never signs up for him.
3. Error visibility without a new service: Cloudflare Pages Function
   logs for /api/applications and /api/brief, checked when a form
   failure is reported. Handlers already log status only, never PII
   or secrets. A client error tracker (for example Sentry free tier)
   is a later Marco decision, consent and privacy copy first.

### Alert thresholds

- Home or /apply/ non-200 for 2 consecutive checks (about 10 minutes):
  alert Marco same day with status code and first-seen time.
- Any 502 or 503 from the form functions in logs: check Resend and
  Cloudflare env first, then tell Marco. A 503 means delivery is not
  configured; a 502 means Resend rejected or timed out.
- Certificate under 14 days: alert before it becomes an outage.
- No alerts for 429 rate-limit responses. That is the spam guard
  working, reviewed weekly at most.

### Marco approval gate

Before any of this goes live Marco names: the provider (or Cloudflare
only), the alert email, and the check interval. No keys in the repo,
ever. Keys live in the provider or Cloudflare dashboard only.

## Documented only, not attempted in P2

- Resend API key rotation: Marco action in the Resend and Cloudflare
  dashboards. Rotate, update the Cloudflare Pages secret, redeploy,
  then send one labeled test application to confirm delivery. Iggy
  does not handle the raw key.
- Orphan Netlify site `marco-serrano-2`: support action. Marco has no
  matching repo or account, so removal goes through Netlify support.
  Cloudflare Pages is the only production host; nothing in P2 touches
  Netlify. The `netlify/` folder and `netlify.toml` in this repo are
  legacy fallback code, flagged here, not deleted.

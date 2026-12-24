# Marco Serrano Portfolio

Next.js 15 App Router static-export portfolio (`output: "export"`, `trailingSlash: true`) styled with Tailwind CSS v4. The site is the Serrano Signal storefront: product and web design by Marco Serrano in Orlando, working remote.

## Preview boundary

- Work happens on a preview branch with a Netlify deploy preview. No merge and no production deploy without Marco approving the preview itself.
- Overall UI stays as designed: bento stage, dock, windows, Gon chat, lime on black, mobile chat shell. Changes live inside existing tiles, windows, Notes, case-study routes, and copy unless Marco approves a layout change separately.
- Batch ownership during the Dec 2026 preview: content and components, proof and screenshots, technical files (metadata, schema, config, CI, tests), and generated assets are edited by separate batches. Do not edit another batch's files to make your own gate pass. Report the dependency instead.
- Batch 4 must create `public/og.png`, PNG, 1200x630. Metadata and JSON-LD already reference `/og.png`.

## Commands

- `npm run dev` - Run local Next.js development server
- `npm run build` - Build static export into `out/`
- `npm run typecheck` - TypeScript check (`tsc --noEmit`)
- `npm run lint` - Same TypeScript check. There is no ESLint config or dependency yet, so do not claim lint coverage beyond types.
- `npm test` - Plain `node --test tests/`, no extra test dependency. Content integrity plus Gon matcher static checks.
- `npm run format` - Format codebase with `oxfmt`

Node 22 and npm 10.9.2 are pinned in `package.json` (`engines`, `packageManager`), `netlify.toml`, and CI.

Lockfile blocker: the manifest was renamed to `marco-serrano-portfolio` and the unused `motion` dependency removed, so `package-lock.json` no longer matches and `npm ci` will fail. CI uses `npm install --no-audit --no-fund` until someone regenerates and commits the lockfile, then CI switches back to `npm ci`. Verify how Netlify installs on the first preview deploy for the same reason.

## Deploy diagnosis

The live domain has served an old Vite single-page app where every path returned the same shell, including `/sitemap.xml` and `/robots.txt`. Until proven otherwise, assume the live URL is not this repo.

Before any production merge, confirm in Netlify: linked repo and production branch, deploy history and current production deploy ID (the rollback target), build command `npm run build`, publish directory `out`, env var names and scopes per context, redirect rules, and whether auto-publish is on or a deploy is locked. There is no SPA fallback redirect in `netlify.toml` on purpose. Unknown paths must return the real 404 page.

After merge, verify within 15 minutes: production deploy commit SHA equals the merged main SHA, all indexable routes return 200 with distinct titles, a nonsense path returns a real 404, sitemap is XML, robots is text, `/og.png` is a PNG, security headers are present, and a test brief arrives at the studio inbox. Any gate failure that is not fixable same-hour means rollback to the recorded deploy first, debug second.

## Project structure

- `app/layout.tsx` - Root layout, `next/font/google` (`Inter`, `JetBrains_Mono` with preload off), pre-hydration theme script, optional GoatCounter, site metadata
- `app/page.tsx` - Homepage metadata, JSON-LD graph (Person, Organization Serrano Signal, three Service offers, WebSite, WebPage, selected projects ItemList), and `PortfolioShell`
- `app/work/[slug]/page.tsx` - Static case study routes generated from `content/projects.ts`, with BreadcrumbList JSON-LD
- `app/resume/page.tsx` - Standalone printable resume route
- `app/sitemap.ts` and `app/robots.ts` - Static sitemap (home, selected work, archive work, resume) and robots rules
- `app/error.tsx` and `app/not-found.tsx` - Route error boundary and 404 page
- `app/globals.css` - Tailwind CSS v4 import, Light (`ios`) and Dark (`dark`) semantic design tokens, desktop OS and print styles
- `components/DesktopExperience.tsx` - Full-viewport desktop OS workspace, labeled dock, and app views
- `components/DesktopWindow.tsx` - Clamped movable and resizable window container with accessible 24px controls
- `components/Chat.tsx` - Scripted Gon guide (used inside Desktop OS and as the mobile shell)
- `components/CaseStudyView.tsx` - Shared editorial case study layout with live project links
- `components/ResumeView.tsx` - Shared printable resume layout
- `components/ContactForm.tsx` - Netlify Forms brief form (`serrano-brief`, honeypot `bot-field`, hidden static detection form in `app/layout.tsx`); Formspree only when its env ID is set; direct-email and Calendly fallback on failure. `brief_submit` fires only after the server accepts the brief.
- `app/teardown/page.tsx` - Sample Discovery teardown for a fictional business, labeled sample throughout, no invented client results. Linked from the founding offer tile, Services note, and Gon.
- `components/Icons.tsx` - Single source of truth for app and social SVG glyphs
- `content/projects.ts` - Project metadata, live URLs, and structured case studies. Selected order (Marco Dec 24, 2026): Virtual Office, Concept Demos, RealCost, Digital Marketing Coursework, Demo Drive Hub, Locked-In, Easy Mode, AI Anxiety. Demo Drive Hub stays the unnumbered Main Stage flagship tile. Gon is an archive route.
- `content/conversation.ts` - Gon script nodes, desktop copy, Notes content, and social URLs
- `content/resume.ts` - Resume data
- `lib/site.ts` - Site identity, contact pair, offer prices, selected slugs, OG image constants. Visible copy and JSON-LD must match these values. If an offer content file lands, consolidate to one source.
- `lib/theme.ts` - Light and Dark theme persistence and sync hook
- `lib/tracking.ts` - Single analytics module: GA4 measurement ID G-L2WZXY7VXB plus optional GoatCounter, consent-gated by `components/ConsentBanner.tsx` (localStorage `serrano-analytics-consent`). No analytics script in initial HTML; GA4 loads only after Accept, decline/DNT/GPC means never, pre-consent events are dropped. `components/Analytics.tsx` sends SPA page_view and delegated click events. Never pass personal data as props, and never raw Gon question text, topics only. Privacy note at `/privacy/`.
- `public/_headers` - Netlify CSP and security headers. Cache rules for hashed assets and static files live in `netlify.toml`.
- `tests/` - Node test gates. Keep them dependency-free.
- `.github/workflows/ci.yml` - Banned phrase gate, typecheck, tests, build, export file assertions, bundle size report, optional Lighthouse job.

## Offer and claim rules

- One contact pair everywhere: hello@serranosignal.com and calendly.com/mhmjay15/30min. The tests enforce a single email and a single Calendly link in source.
- Prices (proposal v5.4, canonical Dec 22, 2026): Discovery $600 with a $400 Founding Client Discovery rate for the first 3 clients (founding mentions in necessary pricing places only), Design $1,500, Launch $900 (production deployment to client-owned hosting, domain connection, source handoff; one landing page up to 8 sections or agreed small marketing site, ecommerce/member/custom booking/backend/complex migration quoted separately), $400 credit toward Design only if booked within 30 days after Discovery. Marco runs kickoff/walkthrough/close client calls; no other operator is named client-facing. Walkthroughs are a recorded screen walkthrough, never a named recording tool. Optional Care Plan $99/month via Stripe Subscription, cancel with 7 days notice, or self-managed $0. The private studio domain never appears as a public link (the hello@ inbox is the only exception). JSON-LD offers must match visible copy.
- Marco is a current B.S. Digital Marketing student, expected 2027, Business Certificate May 2025. No school name appears anywhere on the site, per Marco Dec 17 2026. Coursework is labeled academic/coursework, never client results.
- No invented testimonials, logos, ratings, or client results. Private, sample, simulated, and schoolwork material is labeled at first mention.
- Banned legacy terms and stale claims are listed in `tests/content-integrity.test.mjs` and the CI gate. Fix copy to pass, never weaken the gate to ship.

## Theme query params

- `?theme=dark` and `?theme=ios` force a theme for that page load. The override wins over the saved toggle choice and the OS preference, and it is not saved to local storage.
- Without the param, order is saved toggle choice, then OS preference.
- Use the param for screenshots and preview checks of both themes. Any other value is ignored.

## Music restored

The music player and playlist stay, per Marco: no file deletions. `components/MusicPlayer.tsx` and `content/playlist.ts` are restored from main and lazy-loaded with `next/dynamic` in the desktop menu bar and the mobile chat shell, with command palette Play entries dispatching the `marco-music-select` event. The CSP in `public/_headers` allows the cover art hosts (dzcdn, spotifycdn, mzstatic) and the iTunes preview audio host. The Gon matcher keeps its music rule pointing at the player.

## Environment variables

- `NEXT_PUBLIC_FORMSPREE_ID` (optional) - When set, briefs post to Formspree instead of Netlify Forms. When omitted, Netlify Forms capture is the default; direct email and Calendly stay as fallback.
- `NEXT_PUBLIC_GOATCOUNTER_CODE` (optional) - Enables privacy-first analytics. When omitted, no analytics script loads.
- Both are public values baked in at build time. Set them per Netlify context, production and deploy previews separately, and redeploy that context after any change. See `.env.example`.

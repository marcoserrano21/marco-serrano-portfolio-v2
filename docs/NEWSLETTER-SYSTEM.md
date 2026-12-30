# Signal Notes system

Marco's newsletter and blog on marco-serrano.com/blog/, 2 to 3x/week.
Drafted with Marco's approval at least 24 hours before publish. Nothing
publishes or sends without Marco.

## Pillars (rotate, never same pillar twice in a row)
1. Building in public: shipped, broke, cost in time. Real numbers only.
2. Design lessons: one real interface decision, plain language.
3. Marketing notes: research-backed, cited, tested on Serrano first.
4. Life and interests: Orlando, anime, games, food, Penny/Pixel/Spock.

## Calendar (2-3/week, no dilution)
- Tue: Building in public (weekend build recap)
- Thu: Design lesson or Marketing note (alternate weeks)
- Sat: Life and interests or journey update
Marco approved Tue/Thu/Sat Dec 28, 2026; it fits his work schedule and school.
Holiday and holiday-eve dates shift to the next cadence day (first run skips
Dec 31, 2026 New Year's Eve: Dec 29, Jan 2, Jan 5).
Quality gate beats cadence: a weak draft slips a day, never ships thin.
No holiday/holiday-eve sends. One idea per note, 300-600 words.

## Legal-risk scrub (Marco, Dec 28, 2026)
No specific company or business names in the newsletter. Generalized only:
"the day job", "a major EV company", "a local salon". Nothing that could hurt
an employer, a prospect, or Marco, and nothing with lawsuit risk: no employer
naming ever, no internal details, no client/prospect names without written
permission, no unverified claims about any business. Lane 6 legal-risk check
before every release; when in doubt, generalize or cut.

## Recurring segments (Marco, Dec 28, 2026)
Rotate weekly, keep inventing new ones so it never saturates:
- The Leak: one money leak spotted in the wild, generalized, fix explained.
- Whiteboard: the original problem-solving story format, watch the annoyance,
  build the simpler version.
- One Thing I Stole: one idea borrowed from design/marketing/anime/games,
  credited, remixed into Marco's work.
- New segment slots rotate in weekly (Marco + drafting partner co-create names);
  retire any segment that stops pulling read_more_clicks and replies.

## Opener and personal line (Marco, Dec 28, 2026)
Opener is "Yo, welcome in." or "Hey, how's it going." Welcome first, always.
Anime, games, food, and pets (Penny, Pixel, Spock) are in. Too much is
Filipino talk and cringe-talk: keep identity natural and occasional, never a
bit, never forced. Creative direction approved; every tactic still needs
research-backed evidence tied to success metrics before adoption, no vibes-only
growth hacks.

## Co-create with Marco first (Marco, Dec 28, 2026)
Before any note is released, the drafting partner asks Marco questions, ideas,
and concepts so they generate it together. No release without this step. The
brief brings: 2-3 angle options with a recommendation, the hook line, one
question only Marco can answer (memory, opinion, what it felt like), and the
honest number or moment at the center. Marco reacts, adds his words, kills or
picks. Only then is the note drafted in Marco's voice. His answers are the
source material, never decoration added after.

## Storytelling style (Marco, Dec 28, 2026)
Kurzgesagt in-a-nutshell clarity plus Fireship cadence, in Marco's own
writing style, voice, and tone. That means: one big question up front, plain
words for hard things, short punchy sentences, a concrete scene before any
abstraction, scale made human (one whiteboard, one pause, one booking),
curiosity loops that pay off, a satisfying reframe at the end, zero cringe,
zero guru. Fast, warm, honest. If a line could come from any newsletter,
rewrite it until only Marco could have written it.

## Draft and approve gate (24 hours)
- Drafts come from real journey records, sources linked for research claims,
  sample/simulated labeled, zero invented clients/revenue/results.
- Draft lands in `content/posts.ts` with `status: "draft"` at least 24h before
  planned publish. Draft pages render in preview with a visible "Draft preview"
  label and `robots: noindex, nofollow`. Marco approves, edits, or kills. Only
  then status flips to `"published"`, RSS and sitemap pick it up, email sends.
- Voice: Marco casual direct modern, welcome/hook first, pricing never the
  opener, no em dashes, no cringe, no LinkedIn-speak.

## Distribution and Kit signup (`NEXT_PUBLIC_KIT_FORM_ID`)
- Blog canonical on `marco-serrano.com/blog/`, RSS at `/blog/rss.xml`
  (published posts only; drafts never leak into RSS or sitemap).
- Email capture is config-driven for **Kit** via the public build-time env var
  `NEXT_PUBLIC_KIT_FORM_ID`:
  - **When `NEXT_PUBLIC_KIT_FORM_ID` is set** (alphanumeric, `_`, `-`):
    `components/NewsletterSignup.tsx` renders the signup form and POSTs
    `email_address` to `https://app.kit.com/forms/{id}/subscriptions`.
    Validation enforces `maxLength={254}`, email format check, honeypot field
    (`company_website`), AA `aria-describedby` error messages, and an explicit
    consent checkbox stating Purpose and unsubscribe terms. Double opt-in,
    one-click unsubscribe, physical address/footer per CAN-SPAM, never sell
    the list.
  - **When `NEXT_PUBLIC_KIT_FORM_ID` is unset**: the component renders an
    honest non-capturing state reading `"The email list opens soon. RSS works
    today."` with a link to `/blog/rss.xml`. No disabled fake form, no silent
    failure, no fake success.
  - `public/_headers` includes `https://app.kit.com` in `connect-src` and
    `form-action`.
  - Remember: `NEXT_PUBLIC_KIT_FORM_ID` is baked into the static export at
    build time. Set it per environment (preview and production separately) and
    rebuild after changing it.
- Social: every note also ships as an X thread/article release, drafted with
  the note, Marco approves 24h before. Native value first, hook post stands
  alone, link last, 5:1 value to ask, no link-drop spam. LinkedIn excerpt
  staggered 24h. Reddit only as genuine value in-thread, profile sells, no
  link drops.

## Tracking (consent-gated GA4, existing setup)
- `newsletter_signup` event fires **only** after a real Kit `response.ok`
  (no email in props, consent-gated).
- `read_more_click` event `{ post_slug, pillar, source }` on every Read more
  link, consent-gated like all GA4 events here. Hook first sentences under
  15 words with a concrete claim or number, value under 50 words: readers
  decide in about 9 seconds and the first 100 words decide completion. Measure
  clicks and replies, not opens (unreliable after Apple Mail Privacy
  Protection); roughly 2% click rate is the newsletter benchmark to beat, not
  a promise.
- Watch: blog pageviews, signup conversion per post, RSS subscribers where
  measurable, Search Console queries/impressions for `/blog/`, return visits.
- Weekly scorecard with daily analytics: what pulled, what flopped, next
  topics from real questions (Gon unknown questions are topic gold).
- SEO/AI findability: Blog + BlogPosting JSON-LD, canonicals, sitemap weekly
  (blog index + published posts only), descriptive titles, internal links. No
  rankings or traffic promised.

## Current drafts (in preview, unpublished)
1. Strong studio, weak business (`strong-studio-weak-business`, The Leak, Building in public, planned 2027-01-05; Marco's bracketed first-reaction line visibly pending)
2. The whiteboard that started it (`whiteboard-that-started-it`, Whiteboard, Building in public, planned 2026-12-29)
3. Build the fix first, pitch second (`build-the-fix-first`, The Leak, Marketing notes, planned 2027-01-02)
4. Gon learned some manners (`gon-learned-manners`, One Thing I Stole, Design lessons, planned 2027-01-05)

## Research and SWOT (Dec 28, 2026)
Sources: Inbox Alchemy hook research, Newsletrix first-100-words, WriteNexa
hybrid email, Growth In Reverse and ReddGrow Reddit playbooks, Kit pricing
checks Dec 2026. No rankings, traffic, subscribers, or revenue promised.
- Strengths: real journey with honest numbers, owned site and list, proof
  artifacts already live, Marco voice nobody else can copy.
- Weaknesses: zero audience and zero client proof today, Tue-Sat job plus
  school time, no welcome automation on Kit Free.
- Opportunities: build-in-public demand, X threads/articles, Reddit and AI
  search citations, Orlando local angle, Gon questions as topics.
- Threats: saturation and guru fatigue, platform dependence, cadence
  burnout, diluting quality to hit 3x/week. Quality gate beats cadence.
Success (Marco): real people, real momentum, a lead or collaboration, and
ultimately money/revenue/income from it. Track `read_more_click`, signups per
post, replies, leads, and revenue attributed honestly, never inflated.

## Mobile scroll rule (Marco, Dec 28, 2026)
No visible scrollbars on mobile devices/screens, ever. Hide the bar, keep
scroll, show a small animated swipe-down indicator with "Swipe down to
read" that fades after first scroll, reduced-motion static. Lane 6 checks
rendered mobile. Applies to every build, not just Signal Notes.

# GA4 key events: what code sends, what Marco/Iggy must mark in admin

Code side is done in this preview (consent-gated, no PII, `lib/tracking.ts`).
Marking an event as a **key event** can only be done in the GA4 admin UI.
It cannot be done from code, and it is not retroactive: mark them as soon
as each event has fired once, or early conversions will not count.

## Mark these three as key events

| Event | Fires when | Why it is a key event |
| --- | --- | --- |
| `generate_lead` | Application accepted by the server (same moment as `apply_complete`) | GA4's recommended lead event. This is the headline conversion. |
| `apply_complete` | Same moment as `generate_lead` | Readable twin, so reports do not need a legend. |
| `calendly_click` | Any Calendly link clicked (`label` + `page` params) | Booked-call intent, the other real conversion path. |

## Do NOT mark these (funnel diagnostics only)

Marking them would inflate conversions and hide the real rate.

| Event | Params | Use |
| --- | --- | --- |
| `apply_start` | none | Top of the apply funnel. |
| `apply_step` | `step` (number only) | Where people drop off, step by step. |
| `cta_click` | `label`, `page` (path only) | Which button on which page earns the click. |
| `gon_question` | `topic` only, never typed text | What visitors ask Gon about. |

## Admin steps (Marco or Iggy, in the GA4 property for G-L2WZXY7VXB)

1. Accept analytics on the live site and click through once (start the
   application, click a Calendly link) so the events exist. Use
   Admin > DebugView to confirm they arrive. Events only appear in the
   admin lists after they have fired at least once.
2. Admin > Data display > Events: find `generate_lead`, `apply_complete`,
   and `calendly_click`, and switch on "Mark as key event" for each
   (or Admin > Data display > Key events > New key event, same names).
3. Admin > Data display > Custom definitions: create event-scoped custom
   dimensions for `step`, `label`, `page`, and `topic` so they can be
   used in reports. Without this, the params are collected but not
   reportable.
4. Check Admin > Data display > Key events shows exactly the three above
   as key events from this funnel. Leave `apply_start`, `apply_step`,
   `cta_click`, and `gon_question` unmarked.

## Privacy contract (enforced in code and tests)

- Nothing fires before the visitor accepts analytics. Decline, Do Not
  Track, or Global Privacy Control means the tag never loads and events
  are dropped, not queued.
- No names, emails, phone numbers, form answers, or raw Gon question
  text in any event. Step numbers, button labels, page paths (no query
  string), and Gon topics only.
- `apply_complete` / `generate_lead` fire only after the server accepts
  the application, never on click or on a failed submit.

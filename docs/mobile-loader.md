# Mobile loading intro (preview, Dec 30 2026)

Mobile only (<=767px), home route only, CSS/SVG only, no sound, no libraries.
Deep Forest: forest `#10231B`, cream `#F7F6F3`, sprout `#D8F3A5`.

## Locked behavior (Marco)

- First visit: locked 4.5s, no skip control.
- Returning visit (`localStorage marco-loader-visited-v1`): 2.6s, Skip intro
  button (48px) plus tap anywhere to skip.
- Refresh repeats the intro every load; the flag only picks the variant.
- Fades into the Gon chat underneath. Tagline: "Websites, marketing, and AI
  tools for people ready to grow." No pricing in the loader.
- Re-animated Dec 30 2026 (Marco: too many moving parts at once,
  components must not touch): one element moves at a time, each in a
  reserved row. 52px between mark and name, 28px between name and
  tagline. No Serrano Signal text in the loader, no signal rings, no
  letter stagger, no Gon peek inside the loader.
- After load, Gon's actual face replaces the "G" in the chat header
  (components/GonAvatar.tsx): spiky dark-green hair, big brown eyes,
  grin, green jacket, orange trim. Three movements loop forever,
  sequentially: blink + grin, head tilt/nod, hair bounce + hand wave,
  rest beat, repeat (6s). Reduced motion: still face.
- Desktop (>=768px) never renders it; CSS hides it there as a second lock.
- Reduced motion: static poster, 700ms, short fade.
- Failsafe: JS hard timeout at 6.5s plus a CSS auto-dismiss animation at
  6.5s. If JS fails before mount, the loader never renders and the parsed
  page shows. Skeleton never traps the page.
- Consent banner is held (`html[data-mobile-loader="active"]`) until the
  loader is gone, so it cannot cover Skip or the Gon choices.

## Choreography (first visit; returning compresses via --loader-total)

| Time | Beat |
| --- | --- |
| 0.0-1.9s | M mark draws itself, fills sprout, settles. Nothing else moves. |
| 2.0-2.7s | MARCO SERRANO rises into its reserved row, 52px below the mark |
| 2.8-3.5s | Tagline rises into its reserved row, 28px below the name |
| 3.5-4.05s | Hold still |
| 4.05-4.50s | Whole frame fades into the Gon chat; animated Gon face is in the header |

## Inspiration library (DNA only, never copy)

Source: `~/workspace/inspiration-library/library.json` (160 entries).

| Reference | DNA axis | Borrow | Do not copy |
| --- | --- | --- | --- |
| DIA Studio (graphic-kinetic) | Kinetic identity | Type as the moving brand system; letters assembling as identity, not decoration | Their typefaces, layouts, client work |
| Studio Dumbar/DEPT (graphic-kinetic) | Motion-first identity | Logo behavior (draw, pulse) carrying the brand before any copy lands | Their marks and motion curves |
| Golden Wolf (motion) | Playful character | A character beat with personality at the end of a brand sequence (Gon peek) | Their characters, illustration style |
| BUCK (motion) | Brand film pacing | Short staged beats with a hold before the reveal; one idea per beat | Their films, compositions |
| Awwwards (galleries) | Award-site intro standard | Preloader as a designed first impression, not a spinner | Any specific site's intro |
| CodePen GreenSock profile (marco-shared) | Motion feel | Easing/pacing reference for draw + stagger feel, rebuilt in pure CSS | GSAP code, pens, layouts |

Anti-sameness: no other Serrano surface uses a draw-on mark intro or a
living character avatar in the header; the loader is its own system on the
shared Deep Forest palette.

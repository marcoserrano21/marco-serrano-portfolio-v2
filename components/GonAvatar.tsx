"use client";

/**
 * Gon in the chat header (Marco, Dec 30 2026), replacing the plain
 * "G" letter. Generated portrait image (public/gon-avatar.png,
 * travels as .b64 like the other public binaries), matched to
 * Marco's reference: tall spiky black hair with dark green sheen,
 * big brown eyes, wide open grin, green jacket with orange trim.
 * No SVG, no vectors, per Marco.
 *
 * The image itself is animated the whole time, three movements on
 * one 6s loop, one after another so it never feels busy:
 *   1. nod and tilt
 *   2. happy bounce
 *   3. side-to-side wiggle
 * Then it rests a beat and repeats. Reduced motion: still image.
 * Animation lives in globals.css (.gon-avatar-img), transform-only,
 * fixed box so the header never shifts.
 */
export function GonAvatar() {
  return (
    <span className="gon-avatar" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="gon-avatar-img"
        src="/gon-avatar.png"
        alt=""
        width={42}
        height={42}
        draggable={false}
      />
    </span>
  );
}

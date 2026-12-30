"use client";

import Link from "next/link";
import { track } from "@/lib/tracking";

// Hook first, Read more second: the click is the retention signal Marco
// tracks. track() is consent-gated in lib/tracking.ts, so no event fires
// before analytics consent, and no personal data is sent.
export function ReadMoreLink({
  slug,
  pillar,
  source,
}: {
  slug: string;
  pillar: string;
  source: string;
}) {
  return (
    <Link
      className="blog-readmore"
      href={`/blog/${slug}/`}
      onClick={() => track("read_more_click", { post_slug: slug, pillar, source })}
    >
      Read more
      <span className="blog-readmore-arrow" aria-hidden="true">
        {" "}
        →
      </span>
    </Link>
  );
}

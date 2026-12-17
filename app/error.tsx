"use client";

import Link from "next/link";
import { contactEmail } from "@/lib/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mesh flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md space-y-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">Error</p>
        <h1 className="text-3xl font-bold tracking-tight">Something broke on this view.</h1>
        <p className="text-sm text-[var(--muted)]">
          Try reloading this section, head back to the portfolio, or email{" "}
          <a href={`mailto:${contactEmail}`} className="underline">
            {contactEmail}
          </a>
          .
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="lime-chip-btn">
            Try again
          </button>
          <Link href="/" className="case-secondary-btn">
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}

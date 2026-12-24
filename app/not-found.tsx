import type { Metadata } from "next";
import Link from "next/link";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page does not exist on the Serrano Signal portfolio.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main className="mesh flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md space-y-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">404</p>
        <h1 className="text-3xl font-bold tracking-tight">That page does not exist.</h1>
        <p className="text-sm text-[var(--muted)]">
          Head back to the portfolio to browse Serrano Signal work and pricing, or email{" "}
          <a href={`mailto:${contactEmail}`} className="underline">
            {contactEmail}
          </a>
          .
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/" className="lime-chip-btn inline-flex items-center">
            Back to portfolio
          </Link>
          <Link href="/resume/" className="case-secondary-btn inline-flex items-center">
            Resume
          </Link>
        </div>
      </div>
    </main>
  );
}

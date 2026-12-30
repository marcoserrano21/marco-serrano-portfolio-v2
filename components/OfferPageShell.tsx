import Link from "next/link";
import type { ReactNode } from "react";
import { founding } from "@/content/offer";

type ActiveOfferRoute = "orlando" | "promise" | "scorecard" | "proof";

type OfferPageShellProps = {
  active: ActiveOfferRoute;
  smallPrint: string;
  children: ReactNode;
};

export function OfferPageShell({ active, smallPrint, children }: OfferPageShellProps) {
  return (
    <div className="op-page">
      <a className="op-skip" href="#main-content">
        Skip to main content
      </a>

      <header className="op-header">
        <nav className="op-nav" aria-label="Primary">
          <Link href="/" className="op-nav-back">
            Back to portfolio
          </Link>
          <div className="op-nav-links">
            <Link
              href="/orlando/"
              className="op-nav-link"
              aria-current={active === "orlando" ? "page" : undefined}
            >
              Orlando
            </Link>
            <Link
              href="/promise/"
              className="op-nav-link"
              aria-current={active === "promise" ? "page" : undefined}
            >
              Promise
            </Link>
            <Link
              href="/proof/"
              className="op-nav-link"
              aria-current={active === "proof" ? "page" : undefined}
            >
              Proof
            </Link>
            <Link
              href="/scorecard/"
              className="op-nav-link"
              aria-current={active === "scorecard" ? "page" : undefined}
            >
              Scorecard
            </Link>
          </div>
        </nav>
      </header>

      <main id="main-content" className="op-main">
        {children}
      </main>

      <footer className="op-footer">
        <p className="op-small-print">{smallPrint}</p>
        <nav className="op-footer-links" aria-label="Footer">
          <Link href="/">Portfolio</Link>
          <Link href={active === "orlando" ? "/promise/" : "/orlando/"}>
            {active === "orlando" ? "Written promise" : "Orlando"}
          </Link>
          {active !== "proof" ? <Link href="/proof/">Proof</Link> : null}
          {active !== "scorecard" ? <Link href="/scorecard/">Scorecard</Link> : null}
          <Link href="/blog/">Signal Notes</Link>
          <Link href="/resume/">Resume</Link>
          <Link href="/privacy/">Privacy</Link>
        </nav>
      </footer>
    </div>
  );
}

type OfferCtaPairProps = {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  secondaryExternal?: boolean;
  purposeLine: string;
};

export function OfferCtaPair({
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  secondaryExternal = false,
  purposeLine,
}: OfferCtaPairProps) {
  const isInternalPath =
    !secondaryExternal && secondaryHref.startsWith("/") && !secondaryHref.startsWith("//");

  return (
    <div className="op-cta-group">
      <div className="op-cta-row">
        <a className="op-btn op-btn-primary" data-cta="primary" href={primaryHref}>
          {primaryLabel}
        </a>
        {isInternalPath ? (
          <Link className="op-btn op-btn-secondary" href={secondaryHref}>
            {secondaryLabel}
          </Link>
        ) : secondaryExternal ? (
          <a
            className="op-btn op-btn-secondary"
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {secondaryLabel}
          </a>
        ) : (
          <a className="op-btn op-btn-secondary" href={secondaryHref}>
            {secondaryLabel}
          </a>
        )}
      </div>
      <p className="op-purpose">{purposeLine}</p>
    </div>
  );
}

// Fear reducer (Marco Dec 29, 2026): sits beside the zero-clients honesty
// so the risk reversal answers the fear in the same breath. Plain, short,
// sourced from content/offer.ts so prices cannot drift. No bookings or
// rankings promise, ever: timing and the fixed price are the promise.
export function FoundingRiskReversal({ heading }: { heading: string }) {
  const half = `$${(founding.price / 2).toLocaleString("en-US")}`;
  return (
    <div className="op-risk">
      <h3 className="op-risk-heading">{heading}</h3>
      <ul className="op-risk-list">
        <li>
          Founding Client Discovery is {founding.priceLabel} for the first {founding.spots} clients,
          then {founding.regularPriceLabel}. Half now ({half}), half on delivery ({half}).
        </li>
        <li>Your clickable preview lands within 7 days after we start, or the second half is waived.</li>
        <li>You see the fix before any bigger step. No bookings or rankings promised.</li>
      </ul>
    </div>
  );
}

export type OfferFaqItem = {
  question: string;
  answer: string;
};

export function OfferFaqList({ items }: { items: ReadonlyArray<OfferFaqItem> }) {
  return (
    <div className="op-faq-list">
      {items.map((item) => (
        <details key={item.question} className="op-faq-item">
          <summary className="op-faq-summary">
            <span>{item.question}</span>
            <span className="op-faq-icon" aria-hidden="true" />
          </summary>
          <div className="op-faq-body">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

export function OfferPageSkeleton({ variant }: { variant: ActiveOfferRoute }) {
  return (
    <div className="op-page op-skeleton-page" role="status" aria-busy="true">
      <span className="sr-only">Loading page</span>
      <div aria-hidden="true">
        <div className="op-header">
          <div className="op-nav op-skel-nav">
            <span className="op-skel-bar op-skel-nav-item" />
            <div className="op-nav-links">
              <span className="op-skel-bar op-skel-nav-short" />
              <span className="op-skel-bar op-skel-nav-short" />
            </div>
          </div>
        </div>

        <div className="op-main">
          <div className="op-hero">
            <span className="op-skel-bar op-skel-eyebrow" />
            <span className="op-skel-bar op-skel-h1" />
            <span className="op-skel-bar op-skel-h1 op-skel-h1-short" />
            <span className="op-skel-bar op-skel-line" />
            <span className="op-skel-bar op-skel-line op-skel-line-short" />

            {variant === "orlando" ? (
              <>
                <div className="op-cta-row op-skel-cta-row">
                  <span className="op-skel-bar op-skel-btn" />
                  <span className="op-skel-bar op-skel-btn op-skel-btn-wide" />
                </div>
                <div className="op-skel-media op-skel-bar" />
              </>
            ) : null}
          </div>

          {variant === "promise" ? (
            <div className="op-section">
              <span className="op-skel-bar op-skel-h2" />
              <div className="op-skel-ledger">
                <div className="op-skel-ledger-row">
                  <span className="op-skel-bar op-skel-label" />
                  <span className="op-skel-bar op-skel-price" />
                </div>
                <div className="op-skel-ledger-row">
                  <span className="op-skel-bar op-skel-label" />
                  <span className="op-skel-bar op-skel-price" />
                </div>
                <div className="op-skel-ledger-row">
                  <span className="op-skel-bar op-skel-label" />
                  <span className="op-skel-bar op-skel-price" />
                </div>
                <div className="op-skel-ledger-row">
                  <span className="op-skel-bar op-skel-label" />
                  <span className="op-skel-bar op-skel-price" />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { offer } from "@/content/offer";
import { ogImage, siteName, siteUrl } from "@/lib/site";

const shortTitle = "Terms of use";
const title = `${shortTitle} | Marco Serrano`;
const description =
  "Plain-language terms for marco-serrano.com and Serrano Signal applications, sprints, cancellation, and contact.";
const url = `${siteUrl}/terms/`;

export const metadata: Metadata = {
  title: shortTitle,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: ogImage.url,
        width: ogImage.width,
        height: ogImage.height,
        type: ogImage.type,
        alt: ogImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
};

export default function TermsPage() {
  return (
    <main className="mesh min-h-screen pb-20">
      <nav className="glass sticky top-0 z-30">
        <div className="mx-auto flex min-h-[72px] max-w-5xl items-center justify-between px-4">
          <Link href="/" className="min-h-11 py-3 font-semibold">
            ‹ Back to portfolio
          </Link>
          <span className="text-sm text-[var(--muted)]">Terms of use</span>
        </div>
      </nav>

      <article className="case-study mx-auto max-w-[760px] px-5 pt-16">
        <header className="case-header">
          <p className="case-kicker">Terms of use</p>
          <h1>Plain terms for this site and applications</h1>
          <p className="case-lede">
            Last updated December 28, 2026. Guidance only, not legal advice. Formal project terms
            live in a written agreement before any paid work starts.
          </p>
        </header>

        <section>
          <h2>Applications and no obligation</h2>
          <p>
            Submitting an application at{" "}
            <Link className="underline" href="/apply/">
              /apply/
            </Link>{" "}
            starts a fit review with Marco Serrano. Submitting does not create a client
            relationship, guarantee availability, or charge you anything. Nothing is billed without
            written confirmation and a signed agreement.
          </p>
        </section>

        <section>
          <h2>Sprints, payment, and cancellation</h2>
          <p>
            Published sprint pricing: Founding Client Discovery $400 (first 3 clients) or $600
            standard, Design $1,500, and Launch $900. All sprints bill 50% upfront and 50% on
            delivery via Stripe Invoicing. Discovery includes a $400 upgrade credit toward Design
            only if booked within 30 days after Discovery.
          </p>
          <p>
            There is no money-back guarantee on completed work. If a project ends early, work
            already completed is billed for the time and deliverables produced. After Launch, the
            optional Care Plan is $99/month via Stripe Subscription, cancel with 7 days notice, or
            you may self-manage for $0 after handoff. Small changes outside a plan are $75 each.
          </p>
        </section>

        <section>
          <h2>No guaranteed outcomes</h2>
          <p>
            No specific search rankings, traffic, leads, or revenue results are promised or
            guaranteed. Strategy, audits, design, and builds are delivered based on visible data and
            agreed scope.
          </p>
        </section>

        <section>
          <h2>Intellectual property and acceptable use</h2>
          <p>
            Portfolio content, writing, code, and visual assets belong to Marco Serrano or their
            respective owners unless otherwise labeled. Sample and coursework pieces are labeled as
            such. Please do not scrape, spam, or submit false information through any form on this
            site.
          </p>
        </section>

        <section>
          <h2>Privacy and contact</h2>
          <p>
            See the{" "}
            <Link className="underline" href="/privacy/">
              Privacy note
            </Link>{" "}
            for how analytics and application submissions are handled. Questions? Email{" "}
            <a className="underline" href={offer.emailHref}>
              {offer.email}
            </a>
            .
          </p>
        </section>

        <div className="case-actions">
          <Link href="/" className="case-secondary-btn">
            Back to portfolio
          </Link>
          <Link href="/apply/" className="case-secondary-btn">
            Go to application
          </Link>
        </div>
      </article>
    </main>
  );
}

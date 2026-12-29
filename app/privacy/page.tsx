import type { Metadata } from "next";
import Link from "next/link";
import { ConsentChoiceControl } from "@/components/ConsentChoiceControl";
import { offer } from "@/content/offer";
import { ogImage, siteName, siteUrl } from "@/lib/site";

const shortTitle = "Privacy note";
const title = `${shortTitle} | Marco Serrano`;
const description =
  "How Serrano Signal handles analytics and briefs: GA4 only with your consent, no personal information in events, nothing sold, DNT and GPC respected.";
const url = `${siteUrl}/privacy/`;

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

export default function PrivacyPage() {
  return (
    <main className="mesh min-h-screen pb-20">
      <nav className="glass sticky top-0 z-30">
        <div className="mx-auto flex min-h-[72px] max-w-5xl items-center justify-between px-4">
          <Link href="/" className="min-h-11 py-3 font-semibold">
            ‹ Back to portfolio
          </Link>
          <span className="text-sm text-[var(--muted)]">Privacy note</span>
        </div>
      </nav>

      <article className="case-study mx-auto max-w-[760px] px-5 pt-16">
        <header className="case-header">
          <p className="case-kicker">Privacy note</p>
          <h1>Analytics only with your say-so</h1>
          <p className="case-lede">
            Plain version: this site asks before it measures anything, and no is a complete answer.
          </p>
        </header>

        <section>
          <h2>Google Analytics 4, consent first</h2>
          <p>
            If you accept analytics, Google Analytics 4 counts page views and actions like pricing
            views, case study views, and brief submissions, so Marco can tell which pages earn
            their keep. Google Analytics uses cookies to do that counting. No personal information
            is sent in analytics events: no names, no emails, no form contents, no raw questions
            typed to Gon. Nothing is sold.
          </p>
          <p>
            If you decline, the analytics tag never loads. The same goes if your browser sends Do
            Not Track or Global Privacy Control: no banner, no tag, no events. Your choice is
            stored in your browser on this device. Pressing Escape only dismisses the banner for
            that visit; it never stores a decline. Change your mind anytime below.
          </p>
          <ConsentChoiceControl />
        </section>

        <section>
          <h2>Remembered choices on this device</h2>
          <p>
            So Gon can greet returning visitors and prefill one Apply answer, this site may store
            three non-personal choices in your browser: that you visited, the last topic you
            looked at, and a service door you picked (websites, marketing, or analytics). No name,
            email, phone, answers, or typed questions are stored this way, and nothing leaves
            your device. Declining analytics clears it, Do Not Track or Global Privacy Control
            turns it off, and the Apply page offers a clear button whenever a saved choice is
            used.
          </p>
        </section>

        <section>
          <h2>Applications (/apply/)</h2>
          <p>
            When you submit the application at{" "}
            <Link className="underline" href="/apply/">
              /apply/
            </Link>
            , we collect your name, optional business name, email address, phone number, preferred
            contact method, consent confirmation, and your answers to the 12 discovery questions
            (including optional links, social details, and notes).
          </p>
          <p>
            Purpose: solely to review project fit, prepare a useful response, and reply to you.
            Submitted applications are delivered by email via Resend to{" "}
            <a className="underline" href={offer.emailHref}>
              {offer.email}
            </a>{" "}
            and, when configured, copied to Marco&apos;s private internal Applications review queue.
            We never sell your information or share it for advertising.
          </p>
          <p>
            Retention and deletion: applications are kept only as long as needed to evaluate fit,
            communicate with you, or maintain client records if we work together. To request a copy
            or deletion of your application data, email{" "}
            <a className="underline" href={offer.emailHref}>
              {offer.email}
            </a>
            .
          </p>
          <p>
            Analytics on /apply/ follow the same consent gate above. If you accept analytics, GA4
            receives only step numbers and submission/error events (never your answers, name, email,
            phone, or links). If you decline, or send Do Not Track / Global Privacy Control, nothing
            fires.
          </p>
        </section>

        <section>
          <h2>Briefs and email</h2>
          <p>
            The brief form delivers what you type to Marco so he can reply. That is the whole job
            of the form. Prefer plain email? Write to{" "}
            <a className="underline" href={offer.emailHref}>
              {offer.email}
            </a>{" "}
            instead, or book 30 minutes on Calendly and skip writing entirely.
          </p>
        </section>

        <section>
          <h2>Questions</h2>
          <p>
            Ask Marco directly at{" "}
            <a className="underline" href={offer.emailHref}>
              {offer.email}
            </a>
            . {offer.availability.asyncLabel}. Also see the{" "}
            <Link className="underline" href="/terms/">
              Terms of use
            </Link>
            .
          </p>
        </section>

        <div className="case-actions">
          <Link href="/" className="case-secondary-btn">
            Back to portfolio
          </Link>
        </div>
      </article>
    </main>
  );
}

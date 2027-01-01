// Drop-in: app/case-study/demo-drive-hub/page.tsx (preview only)
import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyAnalytics } from "./analytics-events";

const url = "https://marco-serrano.com/case-study/demo-drive-hub/";
const demoUrl =
  "https://demo-tracker-studio.vercel.app/?utm_source=marco-serrano.com&utm_medium=case-study&utm_campaign=demo-drive-hub-launch";

export const metadata: Metadata = {
  title: "Demo Drive Hub Case Study",
  description:
    "A shared demo-fleet booking app, briefly piloted at one Orlando location and no longer in use. Honest case study by Marco Serrano, outcome numbers pending verification.",
  alternates: { canonical: url },
  openGraph: {
    title: "Demo Drive Hub Case Study | Marco Serrano",
    description:
      "A whiteboard ran the demo fleet. Marco built a shared schedule, piloted it briefly, and labels the ending honestly.",
    url,
    type: "article",
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Demo Drive Hub case study" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Demo Drive Hub Case Study | Marco Serrano",
    description: "Short pilot, less than a month, no longer in use. What was built, and what is not claimed.",
    images: [{ url: "/og.png", alt: "Demo Drive Hub case study" }],
  },
};

const faqs = [
  {
    q: "What is Demo Drive Hub?",
    a: "An independent showroom demo fleet app: live vehicle availability, Find, Start, Finish check-in and check-out, scheduling guardrails, and manager analytics, built for a busy EV retail floor.",
  },
  {
    q: "Is it affiliated with any automaker?",
    a: "No. Demo Drive Hub is an independent portfolio project by Marco Serrano. It is not affiliated with or endorsed by any automotive manufacturer.",
  },
  {
    q: "What did the pilot show?",
    a: "It was a short pilot at one Orlando location. It ran for less than a month and is no longer in use. Outcome numbers were removed from this site until they can be verified from pilot records, so no adoption or time-saving result is claimed.",
  },
  {
    q: "Is it still in use?",
    a: "No. The pilot ended in less than a month. The live link is a sample-data demo store, not a tool a team currently runs on.",
  },
  {
    q: "Can I try it?",
    a: "Yes. The live demo store uses sample data only, no account needed. Reset the sample fleet any time from the fleet screen.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: "A whiteboard ran the demo fleet. The pilot was short, and it ended.",
      description:
        "Case study: an independent EV demo fleet app built to replace a whiteboard with one shared schedule. Short pilot, ended, outcome numbers pending verification.",
      author: { "@type": "Person", name: "Marco Serrano", url: "https://marco-serrano.com/" },
      mainEntityOfPage: url,
      inLanguage: "en-US",
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Marco Serrano", item: "https://marco-serrano.com/" },
        { "@type": "ListItem", position: 2, name: "Demo Drive Hub case study", item: url },
      ],
    },
  ],
};

export default function DemoDriveHubCaseStudy() {
  return (
    <main className="min-h-screen bg-black text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <CaseStudyAnalytics />
      <article className="mx-auto max-w-[880px] px-5 py-16">
        <p className="text-sm uppercase tracking-widest text-lime-300">Case study · Orlando, Florida</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">
          A whiteboard ran the demo fleet. I built a shared schedule. The pilot was short,
          and it ended.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-neutral-300">
          Demo Drive Hub is an independent showroom demo fleet app I designed and built to
          replace a whiteboard, group chats, and memory with live availability, so advisors
          could answer one question fast: which car is free right now? It piloted at one
          Orlando location for less than a month and is no longer in use.
        </p>

        <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            ["Short", "pilot, less than a month"],
            ["Ended", "no longer in use"],
            ["Sample", "live demo data only"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl bg-neutral-900 p-6">
              <dt className="sr-only">{label}</dt>
              <dd className="text-4xl font-bold text-lime-300">{value}</dd>
              <dd className="mt-2 text-sm text-neutral-300">{label}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <a
            href={demoUrl}
            data-analytics="demo_launch_click"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime-300 px-6 py-3 font-semibold text-black"
          >
            Try the live demo (sample data)
          </a>
          <Link
            href="/case-study/demo-drive-hub/checklist/"
            data-analytics="lead_magnet_download"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-neutral-800 px-6 py-3 font-semibold text-white"
          >
            Get the hidden-leak checklist
          </Link>
        </div>

        <h2 className="mt-16 text-2xl font-bold">The problem on the floor</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          The answer to a simple question, which car is free right now, lived in three places:
          a whiteboard, a group chat, and whoever remembered last. That is not just a UX
          problem. It is a trust problem, and it showed up at the exact moment a customer was
          most excited.
        </p>

        <h2 className="mt-12 text-2xl font-bold">What the pilot did not prove</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          A short pilot can prove a tool can be built and tried. It cannot prove lasting
          adoption, time saved, or a result a business should buy on. This one ended in less
          than a month, so this page does not claim those things. Earlier outcome numbers were
          removed until they can be verified from pilot records.
        </p>

        <h2 className="mt-12 text-2xl font-bold">What I built</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Find, Start, Finish. One primary action per vehicle state, status readable at a
          glance, required check-in details, issue flagging, scheduling guardrails, and manager
          views for duration and demand. The design bet was speed: if a tool slows the floor
          down, the floor routes around it. The pilot was too short to prove that bet held.
        </p>
        <figure className="mt-8">
          <img
            src="/work/demo-drive-hub-real-fleet.webp"
            alt="Real Demo Drive Hub fleet screen on desktop showing sample vehicles, availability, battery, and one overdue banner. Sample data."
            className="h-auto w-full rounded-2xl"
            loading="lazy"
            width={1200}
            height={750}
          />
          <figcaption className="mt-3 text-sm text-neutral-400">
            Real fleet screen from the live demo store, sample data. Available first, one
            overdue banner, no popup pile-up.
          </figcaption>
        </figure>
        <figure className="mt-8">
          <img
            src="/work/demo-drive-hub-real-mobile.webp"
            alt="Real Demo Drive Hub vehicle cards on mobile showing availability, battery, and a Start button. Sample data."
            className="mx-auto h-auto w-full max-w-[420px] rounded-2xl"
            loading="lazy"
            width={780}
            height={1200}
          />
          <figcaption className="mt-3 text-center text-sm text-neutral-400">
            Same live fleet on a phone. Find the car, tap Start.
          </figcaption>
        </figure>
        <figure className="mt-8">
          <img
            src="/work/demo-drive-hub-real-checkout.webp"
            alt="Real Demo Drive Hub checkout panel choosing co-pilot, purpose, and duration for a sample vehicle"
            className="h-auto w-full rounded-2xl"
            loading="lazy"
            width={1200}
            height={750}
          />
          <figcaption className="mt-3 text-sm text-neutral-400">
            Real checkout flow. Co-pilot, purpose, duration, confirm. Sample data.
          </figcaption>
        </figure>

        <h2 className="mt-12 text-2xl font-bold">Status, plainly</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Built and briefly piloted at one Orlando location. Ran for less than a month. No
          longer in use. No outcome numbers are claimed on this page until they can be verified
          from pilot records. The live demo below the screenshots runs on sample data, and it
          shows the product, not a current deployment.
        </p>

        <h2 className="mt-12 text-2xl font-bold">What this means for your business</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Your booking flow probably has its own hidden leak: a step everyone assumes is quick
          that quietly eats the day. Serrano Signal Discovery finds it, prices the fix, and
          shows you the plan before you commit to a build. Founding Client Discovery is $400
          for the first 3 clients, then $600.
        </p>
        <Link
          href="/apply/"
          data-analytics="cta_click"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-lime-300 px-6 py-3 font-semibold text-black"
        >
          Apply for Discovery
        </Link>

        <h2 className="mt-16 text-2xl font-bold">Questions</h2>
        <div className="mt-6 space-y-6">
          {faqs.map((f) => (
            <section key={f.q}>
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-2 leading-relaxed text-neutral-300">{f.a}</p>
            </section>
          ))}
        </div>

        <footer className="mt-16 border-t border-neutral-800 pt-8 text-sm text-neutral-400">
          <p>
            Independent portfolio project by Marco Serrano, UI/UX designer, product developer,
            and digital marketing strategist in Orlando, Florida. Not affiliated with or endorsed
            by any automotive manufacturer. Demo data is sample data.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            <Link href="/" className="underline">Portfolio</Link>
            <Link href="/proof/" className="underline">Proof</Link>
            <a href={demoUrl} data-analytics="demo_launch_click" className="underline">
              Live demo (sample data)
            </a>
          </p>
        </footer>
      </article>
    </main>
  );
}

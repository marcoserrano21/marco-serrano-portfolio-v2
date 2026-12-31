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
    "Demo drives averaged 57 minutes, not the 30 everyone assumed. 147 drives, 15 advisors, one independent EV demo fleet app by Marco Serrano.",
  alternates: { canonical: url },
  openGraph: {
    title: "Demo Drive Hub Case Study | Marco Serrano",
    description:
      "The demo drive took 57 minutes. Everyone assumed 30. That gap was eating the showroom.",
    url,
    type: "article",
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Demo Drive Hub case study" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Demo Drive Hub Case Study | Marco Serrano",
    description: "57 minutes actual vs 30 assumed. 147 drives. 15 advisors in 2 weeks.",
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
    a: "147 demo drives logged in about 1.5 months, 15 advisors onboarded in 2 weeks, and an average demo of 57 minutes versus the 30 minutes everyone assumed. Admin time savings of about 50% are an estimate, not a measured in-app result.",
  },
  {
    q: "How long did it take to build?",
    a: "About 5 to 6 weeks, designed and built by Marco Serrano, a UI/UX designer, product developer, and digital marketing strategist in Orlando, Florida.",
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
      headline: "The demo drive took 57 minutes. Everyone assumed 30.",
      description:
        "Case study: an independent EV demo fleet app that replaced whiteboards and group chats with a 30-second check-in.",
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
          The demo drive took 57 minutes. Everyone assumed 30. That gap was eating the showroom.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-neutral-300">
          Demo Drive Hub is an independent showroom demo fleet app I designed and built in about
          5 to 6 weeks. It replaced whiteboards, group chats, and memory with live availability
          and a check-in that takes seconds, so advisors could answer one question fast: which
          car is free right now?
        </p>

        <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            ["147", "demo drives logged in about 1.5 months"],
            ["15", "advisors onboarded in 2 weeks"],
            ["57 vs 30", "minutes actual vs assumed per demo"],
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
            Get the 27-Minute Leak Checklist
          </Link>
        </div>

        <h2 className="mt-16 text-2xl font-bold">The 25-minute moment</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          One availability check took 25 minutes while a guest waited. Not because anyone was
          slow, but because the answer lived in three places: a whiteboard, a group chat, and
          whoever remembered last. That is not a UX problem. That is a trust problem, and it was
          happening at the exact moment a customer was most excited.
        </p>

        <h2 className="mt-12 text-2xl font-bold">The hidden leak</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Scheduling assumed every demo took 30 minutes. Pilot data showed 57. Those extra 27
          minutes are where waits, double-bookings, and awkward apologies came from. You cannot
          staff a floor on a number nobody measured. Measuring it was the first fix; the app
          was the second.
        </p>

        <h2 className="mt-12 text-2xl font-bold">What I built</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Find, Start, Finish. One primary action per vehicle state, status readable at a
          glance, mandatory check-in details that take under 30 seconds, issue flagging,
          scheduling guardrails, and manager analytics on duration and demand. Advisors adopted
          it in 2 weeks because speed is the feature: if a tool slows the floor down, the floor
          routes around it.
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
            Real checkout flow. Co-pilot, purpose, duration, confirm. Seconds, not minutes.
          </figcaption>
        </figure>

        <h2 className="mt-12 text-2xl font-bold">Proof, with the method attached</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Counted in the pilot over about 1.5 months: 147 drives logged, 15 advisors onboarded
          in 2 weeks, 57-minute average demo versus 30 assumed. Estimated, not measured in-app:
          about 50% less admin time per demo. I label the estimate because receipts matter more
          than round numbers.
        </p>

        <h2 className="mt-12 text-2xl font-bold">What this means for your business</h2>
        <p className="mt-4 leading-relaxed text-neutral-300">
          Your booking flow probably has its own 27-minute leak: a step everyone assumes takes
          five minutes that quietly takes twenty. Serrano Signal Discovery finds it, prices the
          fix, and shows you the plan before you commit to a build. Founding Client Discovery is $400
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

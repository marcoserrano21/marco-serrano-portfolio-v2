// Drop-in: app/case-study/demo-drive-hub/checklist/page.tsx
// Ungated printable checklist. Print styles included; browser print-to-PDF
// is the download. No email gate, no fake metrics.
import type { Metadata } from "next";
import Link from "next/link";

const url = "https://marco-serrano.com/case-study/demo-drive-hub/checklist/";

export const metadata: Metadata = {
  title: "The 27-Minute Leak Checklist",
  description:
    "A one-page audit to find where time hides in your booking, demo, or appointment flow. Free, ungated, from Serrano Signal.",
  alternates: { canonical: url },
  openGraph: {
    title: "The 27-Minute Leak Checklist | Marco Serrano",
    description: "Find the step everyone assumes takes 5 minutes that quietly takes 20.",
    url,
    type: "article",
    locale: "en_US",
  },
};

const sections: Array<[string, string[]]> = [
  [
    "1. Time the real flow, not the assumed one",
    [
      "Pick your highest-volume flow: booking, demo, appointment, intake, or check-in.",
      "Write down how long the team assumes each step takes.",
      "Time 10 real runs end to end. Use the median, not the best case.",
      "Circle every step where actual is 1.5x the assumption or more. That is a leak candidate.",
    ],
  ],
  [
    "2. Find where the answer lives",
    [
      "For each step, note where the truth lives: a person, a chat, a spreadsheet, a whiteboard, or a system.",
      "Count handoffs. Every handoff is a wait you cannot see on a dashboard.",
      "Mark any step that stops when one specific person is busy or out.",
    ],
  ],
  [
    "3. Count the customer-facing cost",
    [
      "How long does the customer wait with no update at the worst step?",
      "How many bookings collide, double-book, or need an apology each week?",
      "What does staff re-type that a system already knows?",
    ],
  ],
  [
    "4. Measure for one week",
    [
      "Log start and end time for the flow, every run, for 5 business days.",
      "Track three numbers only: total time, wait time, rework count.",
      "Compare peak hours to quiet hours. Leaks hide at peak.",
    ],
  ],
  [
    "5. Decide the smallest fix",
    [
      "One live source of truth beats three updated ones.",
      "One primary action per state beats a menu of options.",
      "If check-in takes longer than the conversation, the tool is the leak.",
      "Pilot with the busiest team first. Adoption speed is the real test.",
    ],
  ],
];

export default function LeakChecklist() {
  return (
    <main className="min-h-screen bg-black text-white print:bg-white print:text-black">
      <article className="mx-auto max-w-[760px] px-5 py-16 print:py-8">
        <p className="text-sm uppercase tracking-widest text-lime-300 print:text-black">
          Serrano Signal · Free checklist
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight">The 27-Minute Leak Checklist</h1>
        <p className="mt-5 leading-relaxed text-neutral-300 print:text-black">
          Demo drives were assumed to take 30 minutes. They took 57. That 27-minute gap ran the
          whole schedule. This one-page audit finds the same gap in your booking, demo, or
          appointment flow. Print it, run it for a week, keep the numbers honest.
        </p>
        <button
          type="button"
          data-analytics="lead_magnet_download"
          className="mt-8 inline-flex min-h-11 items-center rounded-full bg-lime-300 px-6 py-3 font-semibold text-black print:hidden"
        >
          Print or save as PDF
        </button>
        {/* Wire onClick to window.print() in the client wrapper when landing. */}

        {sections.map(([title, items]) => (
          <section key={title} className="mt-12">
            <h2 className="text-xl font-bold">{title}</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-neutral-300 print:text-black">
                  <span aria-hidden="true" className="mt-1 inline-block h-4 w-4 shrink-0 rounded-sm border border-neutral-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-14 rounded-2xl bg-neutral-900 p-6 print:border print:bg-white">
          <h2 className="text-xl font-bold">Found a leak?</h2>
          <p className="mt-3 leading-relaxed text-neutral-300 print:text-black">
            Serrano Signal Discovery maps the leak, prices the fix, and gives you the plan before
            any build commitment. Founding Client Discovery is $400 for the first 3 clients, then $600.
          </p>
          <Link
            href="/apply/"
            data-analytics="cta_click"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-lime-300 px-6 py-3 font-semibold text-black print:hidden"
          >
            Apply for Discovery
          </Link>
          <p className="mt-4 text-sm text-neutral-400 print:text-black">
            Background:{" "}
            <Link href="/case-study/demo-drive-hub/" className="underline">
              the Demo Drive Hub case study
            </Link>
            . Numbers there are pilot observations; the admin-time saving is labeled an estimate.
          </p>
        </section>
      </article>
    </main>
  );
}

import type { Choice, Message, NodeId } from "./conversation";
import { founding, getSprint, offer, offerTermsLine, pricingLine, type SprintId } from "./offer";
import { COURSEWORK_DRIVE_URL } from "./resume";

export type GonAnswer = {
  nodeId?: NodeId;
  messages: Message[];
  choices: Choice[];
  followUps?: Choice[];
  showResume?: boolean;
  openResumeWindow?: boolean;
  triggerTheme?: boolean;
  /** Retrieval topic, carried into the next question for follow-ups. */
  topic?: string;
  /** Facts the answer is grounded in, for on-device rephrasing. */
  groundedFacts?: string;
};

const briefChoices: Choice[] = [
  { label: "Send a brief", next: "contact" },
  { label: "See shipped work", next: "work" },
];

const text = (value: string): Message => ({ kind: "text", text: value });

export const gonFacts = {
  name: "Marco Serrano",
  place: "Orlando, Florida",
  school: "B.S. Digital Marketing expected 2027, Business Certificate May 2025",
  brand: offer.brand,
  calendly: offer.calendlyUrl,
  email: offer.email,
  coursework: COURSEWORK_DRIVE_URL,
};

export function servicesAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(offer.oneLiner),
      text(
        `Three sprints, priced in the open. ${pricingLine} Discovery is the recommended starting point.`,
      ),
      text(offerTermsLine),
    ],
    choices: briefChoices,
  };
}

export function pricingAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(`Here is the full price list. ${pricingLine}`),
      text(`${offer.terms.paymentSummary} ${founding.summary}`),
    ],
    choices: briefChoices,
  };
}

export function foundingAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(founding.summary),
      text(
        `Discovery is the recommended starting point for Serrano Signal work. ${offer.terms.paymentSummary} ${offer.terms.revisionLabel}, plus ${offer.terms.bugFixLabel.toLowerCase()}.`,
      ),
    ],
    choices: briefChoices,
  };
}

export function sprintAnswer(id: SprintId): GonAnswer {
  const sprint = getSprint(id);
  const foundingNote =
    id === "discovery" ? ` Founding price is ${founding.priceLabel} for the first ${founding.spots} clients.` : "";
  const creditNote =
    id === "design" ? ` Discovery carries the ${offer.terms.upgradeCreditLabel.toLowerCase()}.` : "";
  return {
    nodeId: "services",
    messages: [
      text(
        `${sprint.name} is ${sprint.priceLabel} over ${sprint.timelineLabel}.${foundingNote} ${sprint.summary}${creditNote}`,
      ),
      text(
        `${offer.terms.paymentSummary} ${offer.terms.revisionLabel}, plus ${offer.terms.bugFixLabel.toLowerCase()}.`,
      ),
    ],
    choices: briefChoices,
  };
}

export function teardownAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        `There is a sample Discovery teardown on this site, built on a fictional home-cleaning business and labeled as a sample the whole way through. It shows the bottleneck, the evidence to check, the fix, and what to measure, with no invented client results. Discovery itself is ${founding.priceLabel} for the first ${founding.spots} founding clients, ${founding.regularPriceLabel} after, ${founding.timelineLabel}.`,
      ),
      { kind: "link", label: "See the sample teardown", href: "/teardown/" },
    ],
    choices: briefChoices,
  };
}

export function timelineAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        "Discovery runs 7 to 10 days. Design runs 14 to 21 days. Launch runs 14 days. Exact dates are confirmed after kickoff.",
      ),
    ],
    choices: briefChoices,
  };
}

export function revisionsAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        `Every sprint includes ${offer.terms.revisionLabel.toLowerCase()} and ${offer.terms.bugFixLabel.toLowerCase()}. One consolidated round keeps feedback in one place instead of scattered across threads.`,
      ),
    ],
    choices: briefChoices,
  };
}

export function availabilityAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [text(offer.availability.summary)],
    choices: briefChoices,
  };
}

export function bookingAnswer(): GonAnswer {
  return {
    messages: [
      text(`Book 30 minutes here. ${offer.availability.callsLabel}.`),
      { kind: "link", label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
    choices: [
      { label: "Send a brief instead", next: "contact" },
      { label: "See pricing", next: "services" },
    ],
  };
}

export function emailAnswer(): GonAnswer {
  return {
    messages: [
      text(`Email Marco at ${offer.email}. ${offer.availability.asyncLabel}.`),
      { kind: "link", label: offer.email, href: offer.emailHref },
    ],
    choices: [
      { label: "Send a brief", next: "contact" },
      { label: "See pricing", next: "services" },
    ],
  };
}

export function audienceAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        `Serrano Signal is built for ${offer.audience}. ${offer.disciplines}, from Orlando and remote. If you are not sure where to start, Discovery is the recommended starting point at ${founding.priceLabel} for the first ${founding.spots} founding clients.`,
      ),
    ],
    choices: briefChoices,
  };
}

export function paymentAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        `${offer.terms.paymentSummary} ${pricingLine} Discovery also carries the ${offer.terms.upgradeCreditLabel.toLowerCase()}.`,
      ),
    ],
    choices: briefChoices,
  };
}

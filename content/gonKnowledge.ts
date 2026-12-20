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
        `Want one built for your business? Start with Founding Client Discovery, ${founding.priceLabel}. ${offer.terms.paymentSummary} ${offer.terms.revisionLabel}, plus ${offer.terms.bugFixLabel.toLowerCase()}.`,
      ),
    ],
    choices: briefChoices,
  };
}

export function sprintAnswer(id: SprintId): GonAnswer {
  const sprint = getSprint(id);
  const foundingNote =
    id === "discovery"
      ? ` Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients).`
      : "";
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
        `There is a sample Discovery teardown on this site, built on a fictional home-cleaning business and labeled as a sample the whole way through. It shows the bottleneck, the evidence to check, the fix, and what to measure, with no invented client results. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients), ${founding.timelineLabel}.`,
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
        `Serrano Signal is built for ${offer.audience}. ${offer.disciplines}, from Orlando and remote. Want one built for your business? Start with Founding Client Discovery, ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients).`,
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

const mixedChoices: Choice[] = [
  { label: "See concept demos", next: "spec-demos" },
  { label: "Ask about Marco", next: "personal" },
  { label: "See pricing", next: "services" },
];

export function greetingAnswer(): GonAnswer {
  return {
    topic: "greeting",
    messages: [
      text(
        "Hey, glad you dropped in. I am Gon, Marco's slightly over-caffeinated portfolio guide. I keep it strictly to real facts from this site, zero fluff.",
      ),
      text(
        "Want to talk work (Founding Client Discovery, shipped apps, concept demos), or get to know Marco (pets, anime rotation, teams, games)?",
      ),
    ],
    choices: [
      { label: "See pricing", next: "services" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "Ask about Marco", next: "personal" },
      { label: "Send a brief", next: "contact" },
    ],
  };
}

export function whoAreYouAnswer(): GonAnswer {
  return {
    topic: "greeting",
    messages: [
      text(
        "I am Gon, named as a quiet nod to Hunter x Hunter in Marco's anime rotation. Think of me as the front desk for Serrano Signal with a better sense of humor.",
      ),
      text(
        "My one strict rule: I only answer from facts on this site. Prices come straight from the offer sheet, demos stay labeled as concepts, and if I do not know Marco's favorite food, I will not fake it.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function jokeAnswer(): GonAnswer {
  return {
    topic: "joke",
    messages: [
      text(
        'A local website walks into a bar and says "Call [PHONE NUMBER]." The bartender says, "I would, but your contact flow left me on read."',
      ),
      text(
        "True story from the Maid To Clean Orlando concept demo research, minus the bartender. Want to see how Marco fixes real booking friction?",
      ),
    ],
    choices: mixedChoices,
  };
}

export function petsAnswer(): GonAnswer {
  return {
    topic: "pets",
    messages: [
      text(
        "Home in Lee Vista, Orlando has a proper three-pet crew: Penny the dog, plus Pixel and Spock the cats.",
      ),
      text(
        "Two cat supervisors and one dog QA tester. Honestly a stronger review panel than most slide decks.",
      ),
    ],
    choices: [
      { label: "Ask about Marco", next: "personal" },
      { label: "See shipped work", next: "work" },
      { label: "See pricing", next: "services" },
    ],
  };
}

export function animeAnswer(): GonAnswer {
  return {
    topic: "anime",
    messages: [
      text(
        "He has not crowned a number one yet. His anime rotation is Jujutsu Kaisen, Hunter x Hunter, One Punch Man, and Code Geass.",
      ),
      text(
        "Four very different vibes, zero official crown, and yes, I know I share a name with one of them. No favoritism promised.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function teamsAnswer(): GonAnswer {
  return {
    topic: "teams",
    messages: [
      text(
        "Marco's teams are the LA Lakers, the 49ers, and Paper Rex.",
      ),
      text(
        "Basketball, football, and Valorant esports all on the calendar. Win or lose, he shows up for the clutch moments.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function gamesAnswer(): GonAnswer {
  return {
    topic: "games",
    messages: [
      text(
        "On the game rotation: Valorant, Marvel Rivals, and CS:GO.",
      ),
      text(
        "He thinks about software a lot like a good tactical comp: flashy parts do not save a messy flow.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function foodAnswer(): GonAnswer {
  return {
    topic: "food",
    messages: [
      text(
        "He has not put a favorite food on file yet, and I am strictly forbidden from guessing tacos or ramen on his behalf.",
      ),
      text(
        "What I can tell you for sure: Penny the dog, Pixel and Spock the cats, and his anime rotation of Jujutsu Kaisen, Hunter x Hunter, One Punch Man, and Code Geass. Or we can jump back to pricing.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function birthplaceAnswer(): GonAnswer {
  return {
    topic: "origin",
    messages: [
      text(
        "Birthplace is not on file, so I will not guess it. Here is what is confirmed: Marco is Filipino, has family in California, and moved from California to Florida in 2021.",
      ),
      text(
        "Today he lives in Lee Vista, Orlando with his girlfriend, dog Penny, and cats Pixel and Spock.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function favoritePlaceAnswer(): GonAnswer {
  return {
    topic: "origin",
    messages: [
      text(
        "No single favorite place is on file, and I do not invent favorites. What I know for real: he lives in Lee Vista, Orlando with his girlfriend, has family in California, and moved from California to Florida in 2021.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function girlfriendHomeAnswer(): GonAnswer {
  return {
    topic: "home",
    messages: [
      text(
        "Marco lives in Lee Vista, Orlando with his girlfriend and their three-pet household: Penny the dog, and Pixel and Spock the cats.",
      ),
      text(
        "Good work gets built a lot faster when life outside the screen is steady.",
      ),
    ],
    choices: mixedChoices,
  };
}

export function dayJobAnswer(): GonAnswer {
  return {
    topic: "day-job",
    messages: [
      text(
        "By day, Marco is a Tesla Advisor in Orlando. Seeing real customers hesitate, ask questions, and move through real booking flows every shift is basically live UX research.",
      ),
      text(
        "Outside shifts, he runs Serrano Signal and builds practical tools like Demo Drive Hub and the concept demos.",
      ),
    ],
    choices: [
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "See pricing", next: "services" },
    ],
  };
}

export function designTasteAnswer(): GonAnswer {
  return {
    topic: "hobbies",
    messages: [
      text(
        "Design taste: minimalist. Less clutter, sharper hierarchy, clear actions. Music taste: across decades, with a five-track rotation sitting right in the top bar.",
      ),
      text(
        "When he is off the clock, it is Penny, Pixel, and Spock, watching the LA Lakers, 49ers, or Paper Rex, queuing Valorant, Marvel Rivals, or CS:GO, and cycling through his anime rotation.",
      ),
    ],
    choices: mixedChoices,
  };
}

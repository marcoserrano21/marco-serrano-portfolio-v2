import type { Choice, Message, NodeId } from "./conversation";
import { founding, getSprint, offer, offerTermsLine, pricingLine, processLine, sprintInclusionsLine, type SprintId } from "./offer";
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
  { label: "Work with Marco", href: "/apply/" },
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
    topic: "business",
    messages: [
      text(
        `Serrano Signal is ${offer.owner}'s UI/UX, product, and digital marketing studio for ${offer.audience} in Orlando and remote. The focus is simple: spot where customers hesitate or drop off in a real booking or site flow, then build the smaller, clearer fix.`,
      ),
      text(
        "Every project starts with a short Discovery sprint (audit of one flow, marketing check, and a clickable working preview of the key fix) before anyone builds the wrong thing. Marco runs the calls himself, and you own your hosting, domain, and source files.",
      ),
      { kind: "link", label: "See pricing & written promise", href: "/promise/" },
      { kind: "link", label: "Orlando businesses", href: "/orlando/" },
    ],
    choices: [
      { label: "Okay, what does it cost?", next: "services" },
      { label: "Work with Marco", href: "/apply/" },
      { label: "Send a brief", next: "contact" },
      { label: "See shipped work", next: "work" },
    ],
  };
}

export function pricingAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(`${pricingLine} Discovery is the recommended starting point.`),
      text(
        "Discovery covers an audit of one flow, a marketing check, a clickable preview of the key fix, and a fix plan. Design covers wireframes, a clickable prototype, and build-ready specs. Launch covers production build, QA, client-owned hosting, domain connection, and source handoff.",
      ),
      text(
        `Terms: ${offer.terms.paymentSummary} ${offer.terms.summary}`,
      ),
      text(`${offer.terms.carePlanLabel} ${offer.terms.textBackAddonLabel}`),
      text(
        `${offer.terms.previewPlusPlanLabel} ${offer.terms.deliveryGuaranteeLabel} ${offer.terms.leakSnapshotLabel} The current numbers, zero clients included, are on the scorecard, updated weekly.`,
      ),
      { kind: "link", label: "See pricing & written promise", href: "/promise/" },
      { kind: "link", label: "Orlando businesses", href: "/orlando/" },
      { kind: "link", label: "Honest scorecard", href: "/scorecard/" },
      { kind: "link", label: "Concept proof", href: "/proof/" },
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
        `Includes ${getSprint("discovery").includes}. Want one built for your business? Start with Founding Client Discovery, ${founding.priceLabel}. ${offer.terms.paymentSummary} ${offer.terms.revisionLabel}, plus ${offer.terms.bugFixLabel.toLowerCase()}.`,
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
    id === "design" ? ` Discovery carries the ${offer.terms.upgradeCreditLabel}.` : "";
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
        `There is a sample Discovery teardown on this site, built on a fictional home-cleaning business and labeled as a sample the whole way through. It shows the bottleneck, the marketing audit (local SEO check, funnel leak map, data snapshot where visible, 3 ranked growth moves), the clickable working preview of the key fix, and what to measure, with no invented client results and no rankings or traffic promised. Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients), ${founding.timelineLabel}.`,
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
      text(`Book 30 minutes with Marco here. ${offer.availability.callsLabel}.`),
      { kind: "link", label: "Book a 30-min call", href: offer.calendlyUrl },
    ],
    choices: [
      { label: "Send a brief instead", next: "contact" },
      { label: "Okay, what does it cost?", next: "services" },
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
      { label: "Okay, what does it cost?", next: "services" },
    ],
  };
}

export function audienceAnswer(): GonAnswer {
  return {
    nodeId: "services",
    messages: [
      text(
        `Serrano Signal is built for ${offer.audience}. ${offer.disciplines}, from Orlando and remote. Discovery is the recommended starting point, and Marco runs the client calls himself.`,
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
        `${offer.terms.paymentSummary} ${pricingLine} Discovery also carries the ${offer.terms.upgradeCreditLabel}.`,
      ),
    ],
    choices: briefChoices,
  };
}

const mixedChoices: Choice[] = [
  { label: "Show me the work", next: "work" },
  { label: "Who is Marco?", next: "personal" },
  { label: "Concept demos", next: "spec-demos" },
];

export function greetingAnswer(): GonAnswer {
  return {
    topic: "greeting",
    messages: [
      text(
        "Yo, welcome in. Glad you stopped by. I am Gon, Marco's guide around here, and I stick to real facts from this site. Zero fluff.",
      ),
      text(
        "Quick one: when was the last time a website actually made booking easy for you? While you think, want the whiteboard story, the shipped work, or Marco himself?",
      ),
    ],
    choices: [
      { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
      { label: "Show me the work", next: "work" },
      { label: "Who is Marco?", next: "personal" },
    ],
  };
}

export function whoAreYouAnswer(): GonAnswer {
  return {
    topic: "greeting",
    messages: [
      text(
        "I am Gon, named after Marco's favorite anime, Hunter x Hunter. Think of me as the front desk for Serrano Signal with a better sense of humor.",
      ),
      text(
        "My one strict rule: I only answer from facts on this site. Demos stay labeled as concepts, and favorites come from Marco himself. Filipino food, for the record.",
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
        "Penny the dog, plus Pixel and Spock the cats. That is Marco's three-pet crew at home in Orlando, Florida.",
      ),
      text(
        "Two cat supervisors and one dog QA tester. Honestly a stronger review panel than most slide decks.",
      ),
    ],
    choices: [
      { label: "Who is Marco?", next: "personal" },
      { label: "See shipped work", next: "work" },
      { label: "Okay, what does it cost?", next: "services" },
    ],
  };
}

export function animeAnswer(): GonAnswer {
  return {
    topic: "anime",
    messages: [
      text(
        "Hunter x Hunter is the favorite. That is literally why I am called Gon.",
      ),
      text(
        "The rest of the rotation: Jujutsu Kaisen, One Punch Man, and Code Geass. Strong bench, clear starter.",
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
        "Any Filipino food, honestly. That is the whole answer and he stands by it.",
      ),
      text(
        "Born in the Philippines, so this is not a phase. It is heritage with seasoning.",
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
        "Marco was born in the Philippines. He is Filipino, has family in California, and moved from California to Florida in 2021.",
      ),
      text(
        "Today he lives in Orlando, Florida with his girlfriend, dog Penny, and cats Pixel and Spock.",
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
        "Home, first answer, no hesitation. Seriously though, Hawai'i. He felt like he belonged there, and that kind of feeling sticks.",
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
        "Marco lives in Orlando, Florida with his girlfriend and their three-pet household: Penny the dog, and Pixel and Spock the cats.",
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
        "By day, Marco works as a customer experience advisor at a major EV company in Orlando. Watching real customers hesitate, ask questions, and move through real booking flows every shift is basically everyday UX research.",
      ),
      text(
        "Outside shifts, he runs Serrano Signal and builds practical tools like Demo Drive Hub and the concept demos.",
      ),
    ],
    choices: [
      { label: "Demo Drive Hub", next: "demo-drive-hub" },
      { label: "See concept demos", next: "spec-demos" },
      { label: "Okay, what does it cost?", next: "services" },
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

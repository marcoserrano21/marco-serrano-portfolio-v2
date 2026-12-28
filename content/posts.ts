// Signal Notes: Marco's newsletter/blog. Every post starts as a draft.
// Nothing publishes without Marco's approval at least 24 hours before it
// goes out. Facts only: real journey, labeled sample/simulated where used,
// no invented clients, revenue, or results.
// Co-creation gate (Marco Dec 28, 2026): before release, Iggy asks Marco
// questions/ideas/concepts and they generate the note together; his answers
// are source material. Storytelling: Kurzgesagt in-a-nutshell clarity +
// Fireship cadence, always Marco's voice/tone. No release without both.
// Legal scrub (Marco Dec 28, 2026): no specific company/business names,
// generalized only, nothing hurting employers or risking a lawsuit.
// Segments rotate: The Leak, Whiteboard, One Thing I Stole, plus new
// recurring segments weekly. Opener: "Yo, welcome in." Anime/games/food/
// pets yes; too much Filipino talk or cringe-talk no.

export type Pillar =
  | "Building in public"
  | "Design lessons"
  | "Marketing notes"
  | "Life and interests";

export const pillars: { name: Pillar; promise: string }[] = [
  { name: "Building in public", promise: "What I shipped, what broke, what it cost in time." },
  { name: "Design lessons", promise: "One real interface decision, explained plainly." },
  { name: "Marketing notes", promise: "Research-backed growth notes, tested on my own work first." },
  { name: "Life and interests", promise: "Orlando, anime, games, food, and the human behind the studio." },
];

export type Post = {
  slug: string;
  title: string;
  dek: string;
  hook: string;
  segment: string;
  pillar: Pillar;
  status: "draft" | "approved" | "published";
  plannedDate: string;
  readMinutes: number;
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "whiteboard-that-started-it",
    title: "The whiteboard that started it",
    dek: "A dry-erase board, double-booked demo drives, and the first tool I built because the problem would not leave me alone.",
    segment: "Whiteboard",
    hook: "147 demo drives. Zero double-bookings. One whiteboard started it.",
    pillar: "Building in public",
    status: "draft",
    plannedDate: "2026-12-29",
    readMinutes: 4,
    body: [
      "Yo, welcome in. This is the first note, so let me start where the work actually started: a dry-erase whiteboard.",
      "Demo drives were being tracked by hand. Names, times, cars, all marker and memory. When two people booked the same slot, nobody found out until a customer was standing there. I watched that pause happen enough times that it stopped feeling like a small problem.",
      "So I built Demo Drive Hub. Not a startup pitch, just a tool for the team I worked with every day. Fifteen advisors onboarded in the pilot. One hundred forty-seven drives ran through it in about six weeks, with zero reported double-bookings. Booking went from three to five minutes down to under a minute.",
      "Here is the lesson I keep reusing: the best first product is rarely an idea. It is a repeated annoyance you can watch up close. If you can see where people get stuck, you can build the simpler version.",
      "That is still the whole job at Serrano Signal. Watch where booking gets hard. Build the version that makes it easy. Measure whether it actually helped.",
      "Next note: why I now build the fix before I ever pitch it.",
    ],
  },
  {
    slug: "build-the-fix-first",
    title: "Build the fix first, pitch second",
    dek: "Seven concept demos, zero clients claimed. Why showing the work beats describing it, and what honesty costs and buys.",
    segment: "The Leak",
    hook: "Seven demos built. Zero clients claimed. Revenue still zero.",
    pillar: "Marketing notes",
    status: "draft",
    plannedDate: "2027-01-02",
    readMinutes: 4,
    body: [
      "Most outreach asks a business owner to imagine. Imagine a better booking page. Imagine fewer missed calls. Imagination is expensive when you are busy running a salon, a detailing crew, or a gym.",
      "So I flipped it. I research the business, find the one leak that costs money, and build a working concept demo of the fix before I ever reach out. Seven of those demos are live on my portfolio right now, each labeled concept, each with sample data labeled, zero clients claimed.",
      "That label matters. These businesses are not my clients yet, and pretending otherwise would be the fastest way to lose the trust the demo just earned. Honesty is not a disclaimer here. It is the strategy.",
      "Does it work? Honest answer: the jury is still out. Replies are early, revenue is still zero, and I will report the real numbers here either way. That is the deal with this newsletter. You get the journey as it happens, not the highlight reel after.",
      "If you run a local business, here is the question I ask on every audit: when was the last time your website made booking easy? If you had to pause, that pause is the leak.",
    ],
  },
  {
    slug: "gon-learned-manners",
    title: "Gon learned some manners",
    dek: "A friend told me my portfolio sounded like a sales pitch on the phone. They were right. Here is what changed.",
    segment: "One Thing I Stole",
    hook: "My portfolio sounded like a sales pitch. Gon changed.",
    pillar: "Design lessons",
    status: "draft",
    plannedDate: "2027-01-05",
    readMinutes: 3,
    body: [
      "Feedback I did not want to hear: on the phone, my portfolio was a lot of words, and Gon, the guide who greets visitors, sounded like he was selling something.",
      "They were right. Gon opened with pricing. First screen, first breath, numbers. Nobody feels welcome when the first thing you do is quote them.",
      "So we rewrote him. Now he opens with a welcome and a question: when did a website last make booking easy? Pricing only shows up when someone asks what it costs. Mobile screens went from over a hundred words to about forty. The full detail is still there, one tap deeper, for people who want it.",
      "Design lesson, and it applies way past portfolios: welcome first, hook second, offer third. People decide whether they trust you before they decide whether they can afford you.",
      "Gon is named after my favorite anime, by the way. Penny the dog and Pixel and Spock the cats supervise all design decisions. Their feedback is also blunt.",
    ],
  },
];

export const publishedPosts = posts.filter((post) => post.status === "published");

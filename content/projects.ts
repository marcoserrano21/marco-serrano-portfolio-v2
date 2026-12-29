import { COURSEWORK_DRIVE_URL } from "./resume";

export type ProjectSlug =
  | "demo-drive-hub"
  | "virtual-office"
  | "realcost"
  | "locked-in"
  | "easy-mode"
  | "spec-demos"
  | "the-shape-of-ai-anxiety"
  | "coursework"
  | "gon";

export type ProjectVisual = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type ProjectDemo = {
  name: string;
  area: string;
  friction: string;
  fix: string;
  href: string;
  visual: ProjectVisual;
};

export type Project = {
  slug: ProjectSlug;
  title: string;
  summary: string;
  metric: string;
  tags: string[];
  status?: string;
  artifacts?: string[];
  href?: string;
  hrefLabel?: string;
  readMoreHref?: string;
  readMoreLabel?: string;
  visual?: string;
  visuals?: ProjectVisual[];
  demos?: ProjectDemo[];
  story: {
    lede: string;
    metrics?: { value: string; label: string }[];
    friction: string;
    shipped: string;
    decisions: { title: string; body: string }[];
    changed: string;
    next: string;
  };
};

// Selected work display order, Marco Dec 24, 2026: Virtual Office,
// Concept Demos, RealCost, Digital Marketing Coursework, then the rest.
// Demo Drive Hub stays the unnumbered Main Stage flagship tile; it sits
// fifth here so All work and Gon read in the same sequence. Gon archive last.
// This is the single source: stage tile, All work, and tests derive from it;
// lib/site.ts mirrors it for metadata and a test pins the two equal.
export const selectedProjectSlugs: ProjectSlug[] = [
  "virtual-office",
  "spec-demos",
  "realcost",
  "coursework",
  "demo-drive-hub",
  "locked-in",
  "easy-mode",
  "the-shape-of-ai-anxiety",
];

export const projects: Project[] = [
  {
    slug: "demo-drive-hub",
    title: "Demo Drive Hub",
    summary:
      "Shared vehicle demo booking app. Replaced a floor whiteboard with one live schedule, piloted at one Orlando location and presented to two more.",
    metric: "147 drives in about 6 weeks · 15 advisors · 0 reported double-bookings",
    tags: ["Product", "Operations", "Booking", "Live app"],
    status: "Piloted at 1 Orlando location, presented to 2 more",
    href: "https://demo-tracker-studio.vercel.app/",
    readMoreHref: "https://crimson-surgeon-4c9.notion.site/The-Demo-Drive-Hub-28dc2787689780abbd0dda2d88ff91c4",
    readMoreLabel: "Read more",
    visual: "/work/demo-drive-hub.svg",
    visuals: [
      {
        src: "/work/demo-drive-hub-booking-flow.webp",
        alt: "Illustrative diagram of the Demo Drive Hub booking flow: pick a vehicle, pick a time, book it, then check the handoff log",
        caption:
          "Illustrative diagram with sample data, not a screenshot. The real pilot logged 147 drives with 15 advisors and 0 reported double-bookings.",
        width: 1200,
        height: 750,
      },
      {
        src: "/work/demo-drive-hub-schedule.webp",
        alt: "Illustrative diagram of a shared vehicle schedule showing sample vehicles as available, out now, or returning",
        caption:
          "Illustrative diagram with sample vehicles and times, not a screenshot. One live schedule every advisor reads instead of a whiteboard.",
        width: 1200,
        height: 750,
      },
    ],
    story: {
      lede: "When vehicle checkouts live on a whiteboard, two advisors can accidentally promise the same car.",
      metrics: [
        { value: "147", label: "Drives logged in about 6 weeks" },
        { value: "15", label: "Advisors onboarded in 2 weeks" },
        { value: "0", label: "Reported double-bookings" },
        { value: "57 min", label: "Actual average drive, vs the assumed 30" },
      ],
      friction:
        "In automotive retail operations, every demo booking took 3 to 5 minutes of updating markers on a dry-erase floor whiteboard and chasing down keys. The floor did not need a huge app, just one live schedule everyone could trust.",
      shipped:
        "I designed a fast shared booking and vehicle checkout app with one flow, live vehicle availability, and a handoff log that works on a tablet. It piloted at one Orlando location, onboarded 15 advisors in 2 weeks, and was presented to two more locations.",
      decisions: [
        {
          title: "One job per screen",
          body: "Book the drive and show who has the vehicle. Extra menus would have slowed advisors mid-shift.",
        },
        {
          title: "Retire the whiteboard",
          body: "If people still checked the physical board, the app failed. Speed had to make the screen the habit.",
        },
        {
          title: "Measure the real drive",
          body: "Drives actually averaged 57 minutes, not the assumed 30. The schedule had to fit the floor as it is, not as the plan imagined it.",
        },
      ],
      changed:
        "Booking dropped from 3 to 5 minutes to 30 to 60 seconds, about a 50% cut in demo-drive admin time. 147 drives in about 6 weeks, 15 advisors, zero reported double-bookings.",
      next: "Add vehicle readiness notes only if advisors ask, and keep the booking path under a minute.",
    },
  },
  {
    slug: "virtual-office",
    title: "Virtual Office",
    summary:
      "The private operations dashboard behind Serrano Signal. Clients, projects, and the work itself in one place, with a public demo on sample data.",
    metric: "Private app · public sample-data demo · public code",
    tags: ["Product", "Operations", "Dashboard", "Serrano Signal"],
    status: "Private app, public sample-data demo, public code",
    href: "https://github.com/marcoserrano21/virtual-office",
    hrefLabel: "Public code on GitHub",
    visuals: [
      {
        src: "/work/virtual-office-demo-desktop.webp",
        alt: "Virtual Office public demo on desktop, an isometric office floor with sample bot names and a sample data badge",
        caption:
          "Real screenshot of the public demo. Sample data only, not live: the real Serrano Signal dashboard stays private.",
        width: 1200,
        height: 750,
      },
      {
        src: "/work/virtual-office-demo-phone.webp",
        alt: "Virtual Office public demo on a phone, showing the office floor, sample status counts, and a sample data badge",
        caption:
          "Real screenshot of the public demo on a phone. Sample data only, not live, and no real client data anywhere in it.",
        width: 390,
        height: 844,
      },
    ],
    story: {
      lede: "Even a one-person studio needs a desk to keep track of work. Mine happens to be software I built.",
      friction:
        "When client notes, project status, and daily tasks live across ten different tabs, things slip. I wanted one calm screen that shows what actually needs attention today.",
      shipped:
        "Virtual Office is my private Serrano Signal dashboard for clients, projects, and getting work done. The real dashboard stays private. A public demo runs on sample data, and the code is public on GitHub.",
      decisions: [
        {
          title: "Private by default",
          body: "Real client and project data never appears in the public demo. Sample data carries the story instead.",
        },
        {
          title: "Built for one operator",
          body: "No team permissions, no admin maze. The interface serves the person doing the work, which is me.",
        },
        {
          title: "Proof, not a pitch deck",
          body: "The public code and sample-data demo let a client inspect how I build systems before trusting me with theirs.",
        },
      ],
      changed:
        "Serrano Signal runs on a tool built for exactly how the studio works. It is the clearest sample of the internal tools I design for clients.",
      next: "Keep it private, keep the public demo on sample data, and let it grow only where the studio feels friction.",
    },
  },
  {
    slug: "realcost",
    title: "RealCost",
    summary:
      "Turns any price into hours of your life, then lets you challenge someone else with the same price without ever sharing your wage. A social experiment, not a finance app.",
    metric: "Live app · exact wage on device · share loop not yet measured",
    tags: ["Product", "Privacy", "Personal finance", "Live app"],
    status: "Live app",
    href: "https://realcost-xi.vercel.app/",
    visual: "/work/realcost.svg",
    visuals: [
      {
        src: "/work/realcost-result.webp",
        alt: "RealCost app showing a sample 80 dollar price converted to 4 hours of work at a sample 20 dollar hourly rate",
        caption:
          "Real app frame from the RealCost marketing video. Sample numbers: $80 at $20/hr take-home is 4 hours, half a shift.",
        width: 1200,
        height: 649,
      },
      {
        src: "/work/realcost-share.webp",
        alt: "RealCost share comparison showing a sample 80 dollar price as about 3 to 5 hours for a friend and 4 hours for you",
        caption:
          "Real app frame from the RealCost marketing video. Sample numbers: the share view carries the price and an approximate hours band, never your exact wage.",
        width: 1200,
        height: 649,
      },
    ],
    story: {
      lede: "Prices hide their real cost. $80 feels abstract until it becomes 4 hours of work.",
      metrics: [
        { value: "4 / 4 / 2", label: "Simulated 10-user audit: yes / maybe / no, labeled simulated, not real users" },
        { value: "90/90", label: "Tests passing after the Dec 27, 2026 device and accessibility pass" },
        { value: "~7,500", label: "Lines removed across three deletion batches, including lockfile" },
        { value: "Unmeasured", label: "Real traffic and share-loop conversion, not yet measured, no user metrics claimed" },
      ],
      friction:
        "Existing budgeting tools demand accounts and bank links before delivering one insight. People already text product links to friends to gut-check a purchase, with no easy way to compare effort without sharing what they make.",
      shipped:
        "Rebuilt Dec 27, 2026 from a simulated 10-user audit (4 yes, 4 maybe, 2 no, labeled simulated). Week 1 Share Trust Pass: guaranteed share and challenge confirmation stating price plus hours band plus never your wage, pending challenge in Shared, recipient hero-size hours, per-card notes, explained disabled states, viewport-capped overlays, price persistence, 80/80 tests. Week 2: recipient branding, Result to Decision to Share ordering, estimate-my-rate helper, desktop rail and frame, glass nav with sliding spring capsule. Then three deletion batches removed dead code and 7 dependencies, streak, heat map, install prompt, tones, categories, and odometer, while legacy stored data stays readable. A device and accessibility pass closed it: zero sub-44px targets from 320 to 1440px measured headless, 16px inputs, AA contrast, dialog focus traps, radiogroup arrows, skip link, 90/90 tests, live at realcost-xi.vercel.app.",
      decisions: [
        {
          title: "One input, one decision",
          body: "One input, one number, one decision, one share. Everything else had to earn its place or get deleted, and about 7,500 lines got deleted.",
        },
        {
          title: "Privacy in the link",
          body: "Exact wage and hours stay on device, never in analytics or share links. Links carry price plus an hours band only, from under 1 hour to 34 plus. Limited allowlisted usage events are stated plainly instead of hidden.",
        },
        {
          title: "Experiment, not finance app",
          body: "RealCost is a social experiment. Monetization stays on hold pending share-loop validation, because charging before the loop proves itself would be guessing.",
        },
      ],
      changed:
        "Production verified live on desktop after every merge, PRs 16 through 21. Honest limits: real iOS device, screen reader, console readout, and recording are still unverified, and share-loop conversion is unmeasured until real traffic arrives. No user metrics are claimed.",
      next: "Get real traffic, measure whether recipients finish the challenge and share back, then decide on monetization from evidence instead of hope.",
    },
  },
  {
    slug: "locked-in",
    title: "Locked-In",
    summary: "A daily focus app with three views: Today, Proof, and Profile. It works offline and needs no account.",
    metric: "Live app · Today / Proof / Profile · works offline",
    tags: ["Product", "Focus", "Works offline", "Live app"],
    status: "Live app",
    href: "https://locked-in-marco.vercel.app/",
    visual: "/work/locked-in.svg",
    visuals: [
      {
        src: "/work/locked-in-three-views.webp",
        alt: "Illustrative diagram of Locked-In's three views: Today for the current block, Proof for finished work, Profile for the month",
        caption:
          "Illustrative diagram with sample data, not a screenshot. Today executes, Proof records, Profile reflects.",
        width: 1200,
        height: 750,
      },
      {
        src: "/work/locked-in-proof.webp",
        alt: "Illustrative diagram of a sample Locked-In week showing finished core blocks per day",
        caption:
          "Illustrative diagram with a sample week, not a screenshot. Only finished core blocks count toward the record.",
        width: 1200,
        height: 750,
      },
    ],
    story: {
      lede: "Most productivity apps reward organizing tasks instead of finishing them.",
      friction:
        "Huge color-coded lists feel productive until the day ends with nothing done. I wanted the next work block, plus an honest record of what finished.",
      shipped:
        "I built a phone-friendly focus app: Today for the current block, Proof for finished work, and Profile for a month-long look back. Everything stays on the device.",
      decisions: [
        {
          title: "Three jobs, three tabs",
          body: "Today executes. Proof records. Profile reflects. None of them becomes a second to-do list.",
        },
        {
          title: "No setup",
          body: "No login, no cloud account, no nagging reminders before the habit exists.",
        },
        {
          title: "Honest streaks",
          body: "Only core blocks count, and edits stay visible so you cannot fake the history.",
        },
      ],
      changed: "Shipped as a small offline focus tool. Cutting half the usual clutter is what made it usable.",
      next: "Add a simple on-device backup before considering any cloud sync.",
    },
  },
  {
    slug: "easy-mode",
    title: "Easy Mode",
    summary:
      "A neighborhood rewards club concept: customers earn shared points for helpful actions like off-peak visits, preorders, and direct pickup, and local businesses pay $0 until extra sales or savings are verified. Live interactive demo, all sample data.",
    metric: "Live interactive demo · sample data only · 0 clients claimed",
    tags: ["Product", "Local business", "Rewards", "Concept demo"],
    status: "Live concept demo, sample data",
    href: "https://serrano-easy-mode-club.pages.dev/",
    hrefLabel: "Open the live Easy Mode demo",
    visual: "/work/easy-mode-hero.webp",
    visuals: [
      {
        src: "/work/easy-mode-hero.webp",
        alt: "Easy Mode live demo hero: a cafe counter photo with the headline Be easy. Get rewarded. and a Try the live demo button",
        caption:
          "Real screenshot of the live Easy Mode demo. Interactive concept with sample data only: no real businesses, members, or revenue.",
        width: 1200,
        height: 833,
      },
      {
        src: "/work/easy-mode-customer.webp",
        alt: "Easy Mode customer view with sample QR verification, a tier ring, and sample cross-business rewards",
        caption:
          "Real screenshot of the live demo, customer view. Sample QR codes, sample points, and sample rewards labeled in the product itself.",
        width: 1200,
        height: 833,
      },
      {
        src: "/work/easy-mode-business.webp",
        alt: "Easy Mode business view showing sample verified actions, sample sales, and payout owed only on verified outcomes",
        caption:
          "Real screenshot of the live demo, business view. Every figure is sample data; the model pays out only on verified outcomes, and a $0 outcomes toggle proves the floor.",
        width: 1200,
        height: 833,
      },
      {
        src: "/work/easy-mode-mobile.webp",
        alt: "Easy Mode live demo on mobile: cafe photo hero with the headline Be easy. Get rewarded. and a Try the live demo button",
        caption:
          "Real mobile screenshot of the live Easy Mode demo. Interactive concept with sample data only: no real businesses, members, or revenue.",
        width: 390,
        height: 844,
      },
    ],
    story: {
      lede: "Be easy, get rewarded: pay customers in points for the habits that already help a small business.",
      metrics: [
        { value: "Live", label: "Interactive demo anyone can click" },
        { value: "3", label: "Helpful actions: off-peak, preorder, pickup" },
        { value: "$0", label: "Business cost until outcomes are verified" },
        { value: "0", label: "Clients or revenue claimed (concept)" },
      ],
      friction:
        "Local businesses lose money in quiet hours, in the lunch rush, and to delivery app commissions, while loyalty cards reward spending instead of the habits that would actually help. One shop alone cannot offer a reward worth chasing.",
      shipped:
        "I built Easy Mode as a live, clickable concept: a customer view and a business view sharing one state, so verifying a sample QR code as a customer instantly updates the business ledger. Customers pick a helpful action, off-peak visit, preorder, or direct pickup, verify it, earn points, climb a Neighbor to Regular to Local Legend tier ring, and unlock rewards redeemable across participating shops. The business view shows sample key numbers and payout owed only on verified outcomes, with a simulate $0 outcomes toggle, an FAQ, and a pilot interest form. Every business, balance, and dollar figure is labeled sample data. No clients, no revenue, no results claimed.",
      decisions: [
        {
          title: "Reward the habit, not the spend",
          body: "Points come from verified helpful actions: showing up off-peak, ordering ahead, picking up direct. That is the behavior a small business actually wants more of.",
        },
        {
          title: "Shared across the block",
          body: "One points balance across neighborhood shops makes the reward worth earning, and a visit earned at one shop can turn into foot traffic at another.",
        },
        {
          title: "$0 until it works",
          body: "Businesses pay only on verified extra sales or avoided delivery commissions. The demo includes a $0 outcomes toggle so an owner can see the floor is really zero.",
        },
      ],
      changed:
        "Shipped as a live interactive concept that proves the full loop in the browser: earn, verify, unlock, and settle, with sample data labeled at every step. It is a concept ready for a small neighborhood pilot, not a launched business.",
      next: "Run a 60-day pilot with a handful of neighboring shops and measure off-peak lift, direct pickup share, and cross-shop redemptions against a baseline before claiming anything.",
    },
  },
  {
    slug: "spec-demos",
    title: "Concept Demos: Built Before the Pitch",
    summary:
      "Seven real Orlando-area businesses researched from public websites (verified Dec 17 to 23, 2026), seven working concept demos built speculatively before any pitch. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
    metric: "7 live concept demos · 7 real businesses researched · 0 clients claimed",
    tags: ["Concept demos", "Local business", "Booking", "Sample data"],
    status: "Speculative concept demos, not clients",
    visual: "/work/spec-demo-ub-hair.webp",
    demos: [
      {
        name: "UB Hair Salon & Spa",
        area: "Winter Garden · Salon & Spa",
        friction:
          "Grand-opening salon listed 9 services with no prices, hours were not listed as times (the site said hours were shared on Instagram), and the booking link was buried in the footer.",
        fix: "Service menu with sample prices labeled, sample hours visible up front, and a 3-step simulated booking request that finishes in under a minute.",
        href: "https://serrano-ub-hair.pages.dev/",
        visual: {
          src: "/work/spec-demo-ub-hair.webp",
          alt: "Concept demo for UB Hair Salon and Spa showing a service menu with labeled sample prices, sample hours, and a 3-step booking flow",
          caption:
            "Real screenshot of the speculative concept demo for UB Hair Salon & Spa (Winter Garden). Simulated booking flow with sample prices and sample hours labeled. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "Maid To Clean Orlando",
        area: "Orlando · House Cleaning",
        friction:
          'Main call CTA literally read "Call [PHONE NUMBER]", an unfilled template placeholder, and the page promised transparent upfront pricing with no dollar figure anywhere.',
        fix: "Working tap-to-call button (sample number labeled), starting-price cards labeled sample, and a 60-second instant quote flow with a live estimate range.",
        href: "https://serrano-maid-to-clean.pages.dev/",
        visual: {
          src: "/work/spec-demo-maid-to-clean.webp",
          alt: "Concept demo for Maid To Clean Orlando showing starting-price cards labeled sample and a 60-second instant quote calculator",
          caption:
            "Real screenshot of the speculative concept demo for Maid To Clean Orlando. Simulated quote flow with sample phone number and sample prices labeled. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "Lam's Mobile Detailing",
        area: "Orlando · Mobile Detailing",
        friction:
          'Headline promised "Book Your Mobile Detail in 60 Seconds" while booking meant filling a form and waiting for a text back with no instant time selection, and the water spigot and power outlet requirement appeared late.',
        fix: "Package picker, tappable sample time slots, upfront water spigot and power outlet check, an on-screen 60-second timer, and instant simulated confirmation with no real booking sent.",
        href: "https://serrano-lams-detailing.pages.dev/",
        visual: {
          src: "/work/spec-demo-lams-detailing.webp",
          alt: "Concept demo for Lam's Mobile Detailing showing a package picker, upfront water and power check, tappable sample time slots, and an on-screen 60-second timer",
          caption:
            "Real screenshot of the speculative concept demo for Lam's Mobile Detailing (Orlando). Simulated booking flow with sample time slots labeled and no real booking sent. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "AD Cleaning Orlando",
        area: "Orlando · House Cleaning",
        friction:
          'Booking asked for date, time, and details before showing any price, and every service card said "Ask for a quote."',
        fix: "Instant estimate first: labeled sample price ranges and time windows up front, then a 3-step request flow with a receipt-style summary.",
        href: "https://serrano-ad-cleaning.pages.dev/",
        visual: {
          src: "/work/spec-demo-ad-cleaning.webp",
          alt: "Concept demo for AD Cleaning Orlando showing an instant estimate prototype with labeled sample price ranges",
          caption:
            "Real screenshot of the speculative concept demo for AD Cleaning Orlando. Simulated estimate flow with sample price ranges and time windows labeled. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "Trio Salon and Boutique",
        area: "Downtown Orlando · Salon & Boutique",
        friction:
          "Booking meant calling or sending a DM, the contact page had no form, and hair services listed no starting prices.",
        fix: "Request-a-time flow with labeled sample hair prices, real published lash prices credited, and a simulated confirmation that sends nothing.",
        href: "https://serrano-trio.pages.dev/",
        visual: {
          src: "/work/spec-demo-trio.webp",
          alt: "Concept demo for Trio Salon and Boutique showing a request-a-time booking flow with labeled sample prices",
          caption:
            "Real screenshot of the speculative concept demo for Trio Salon and Boutique (Downtown Orlando). Simulated booking flow with sample prices and availability labeled. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "FRBJJ Lake Nona",
        area: "Lake Nona · Brazilian Jiu-Jitsu",
        friction:
          "The free-week claim linked to a generic contact form with no track or first-class choice and no instant confirmation, and pricing was unpublished.",
        fix: "Free-week claim built on their real published Mon-Sat schedule, with class choice, instant simulated pass preview, and sample pricing labeled.",
        href: "https://serrano-frbjj.pages.dev/",
        visual: {
          src: "/work/spec-demo-frbjj.webp",
          alt: "Concept demo for FRBJJ Lake Nona showing a free-week claim flow on the real published class schedule with sample pricing labeled",
          caption:
            "Real screenshot of the speculative concept demo for FRBJJ Lake Nona. Real published schedule, simulated pass preview, sample pricing labeled. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
      {
        name: "Leal Marston Salon",
        area: "Downtown Orlando · Salon",
        friction:
          'A priced menu, then phone-only booking: no call to action above the fold, a literal "undefined" on the homepage, and a phone number that was not tappable.',
        fix: "Published starting prices up front, a 3-step online request flow with labeled sample availability, and a tappable call button.",
        href: "https://serrano-leal-marston.pages.dev/",
        visual: {
          src: "/work/spec-demo-leal-marston.webp",
          alt: "Concept demo for Leal Marston Salon showing published starting prices and a 3-step online request flow",
          caption:
            "Real screenshot of the speculative concept demo for Leal Marston Salon (Downtown Orlando). Simulated request flow with sample availability labeled, nothing sent. Not a client, no endorsement.",
          width: 1200,
          height: 844,
        },
      },
    ],
    story: {
      lede: "Seven real Orlando-area businesses researched from public websites (verified Dec 17 to 23, 2026), seven working concept demos built speculatively before any pitch. Simulated booking flows with sample data labeled. Not clients, no endorsement, no results claimed.",
      metrics: [
        { value: "7", label: "Live concept demos shipped" },
        { value: "7", label: "Real businesses researched" },
        { value: "0", label: "Clients claimed (concept work only)" },
        { value: "< 60s", label: "Target simulated booking flow" },
      ],
      friction:
        "Local businesses lose ready buyers to small, easy-to-spot website leaks: missing prices, unfilled phone placeholders, buried booking links, or forms that promise 60-second booking and still make people wait for a text back.",
      shipped:
        "Seven interactive concept demos built speculatively before any pitch. Every demo uses sample data labeled clearly and simulates booking or quoting without sending a real reservation. None of the businesses are clients, none endorsed these demos, and no results are claimed.",
      decisions: [
        {
          title: "Build first",
          body: "Show the working flow before pitching a call. A clickable concept demo demonstrates how friction gets removed better than slides.",
        },
        {
          title: "Label everything",
          body: "Every demo labels sample prices, sample hours, sample phone numbers, and simulated confirmations up front. Concept work is never framed as client work.",
        },
        {
          title: "Friction from public evidence",
          body: "Every change maps to real friction verified on each public website on Dec 17 to 23, 2026, never invented problems.",
        },
      ],
      changed:
        "Seven live, inspectable concept demos showing how Serrano Signal turns real local-business website friction into faster booking flows. Zero clients claimed, zero results invented.",
      next: "Build the next flow around a real client brief through Founding Client Discovery: $400 (regular $600, first 3 clients).",
    },
  },
  {
    slug: "the-shape-of-ai-anxiety",
    title: "The Shape of AI Anxiety",
    summary:
      "An interactive essay that starts with one plain line: the fear is real, the future is not written. It walks through the numbers, the shock, and the choices people still get to make.",
    metric: "Live interactive essay · Pew data, Nov 2023",
    tags: ["Essay", "Storytelling", "Trust", "Interactive"],
    status: "Live interactive essay",
    href: "https://aihumanagency.vercel.app/",
    visual: "/work/ai-anxiety-human-agency.webp",
    visuals: [
      {
        src: "/work/ai-anxiety-human-agency.webp",
        alt: "Artwork from the live essay showing a glowing human figure inside a smooth gray sphere",
        caption:
          "Artwork from the live essay (generative image set), not a screenshot. The essay ends on human agency: what people choose to do next.",
        width: 1400,
        height: 764,
      },
      {
        src: "/work/ai-anxiety-future-shock.webp",
        alt: "Artwork from the live essay showing a classical stone column breaking into digital blocks wrapped in a glowing line",
        caption:
          "Artwork from the live essay (generative image set), not a screenshot. Old structures meeting new tools is the essay's Future Shock chapter in one image.",
        width: 1400,
        height: 764,
      },
    ],
    story: {
      lede: "The fear is real. The future isn't written. That is the whole essay in two sentences.",
      metrics: [
        { value: "52%", label: "More concerned than excited about AI (Pew, Nov 2023)" },
        { value: "10%", label: "More excited than concerned (Pew, Nov 2023)" },
        { value: "36%", label: "Equally concerned and excited (Pew, Nov 2023)" },
        { value: "4", label: "Tribes of AI reaction, each with its own pop-up" },
      ],
      friction:
        "Most AI talk swings between hype and panic. People feel the anxiety, then get handed either a sales pitch or a doom thread. Neither helps anyone decide what to actually do.",
      shipped:
        "I wrote and designed an interactive essay in short chapters: the Dream, the Numbers, Future Shock, a zero-sum mindset toggle you can flip yourself, the Four Tribes of AI reaction with pop-ups for each, and a closing chapter on human agency. A length switcher lets you read the short or long version. The concern numbers come from Pew Research Center, November 2023: 52% more concerned than excited, 10% more excited, 36% equally both. The geography and pace framing is my editorial take, labeled as opinion in the essay, not presented as data.",
      decisions: [
        {
          title: "Flip the mindset yourself",
          body: "The zero-sum toggle lets readers switch between 'AI wins, I lose' and a both-can-win frame. Feeling the switch teaches more than reading about it.",
        },
        {
          title: "Name the tribes",
          body: "Four common reactions to AI, each with its own pop-up. People calm down a little when they can see their own reaction named instead of judged.",
        },
        {
          title: "Short or long, reader's call",
          body: "An essay length switcher respects attention. The argument stays the same, the depth is the reader's choice.",
        },
      ],
      changed:
        "Published as a calm, visual read that ends on agency instead of dread. Explaining a noisy topic plainly, with real numbers attributed and opinion labeled, was the design.",
      next: "Add a ten-second check anyone can use before they trust a clip, and keep the Pew numbers refreshed as new surveys land.",
    },
  },
  {
    slug: "coursework",
    title: "Digital Marketing Coursework",
    summary:
      "Google Ads Search certified, with coursework named plainly: paid search proposals, a real-dataset analytics report, GA4 and Mixpanel measurement, A/B testing in Python and SQL, local SEO, and campaign development. Academic work, not client results.",
    metric: "Google Ads Search certified · B.S. Digital Marketing expected 2027 · coursework",
    tags: ["Google Ads", "Analytics", "A/B testing", "Local SEO", "Campaigns"],
    status: "Academic work",
    artifacts: [
      "Google Ads Search Certification, issued Dec 2026 (credential)",
      "Forge Nutrition analytics optimization report: 3,224 transactions, paid search 5.94% vs non-paid 12.45% conversion (coursework dataset)",
      "Logitech G 90-day Google Ads proposal: $37,500 modeled budget, 3.70x target ROAS (coursework proposal)",
      "Wooting 80HE+ Google Ads Search brief: keywords, negatives, ad copy, KPI targets (coursework)",
      "Credit Karma display campaign plan: CPA and CTR targets, placements, remarketing (coursework)",
      "Netflix GA4 and Mixpanel measurement blueprint (coursework)",
      "Local SEO citations and NAP consistency strategy (coursework)",
      "A/B testing framework in Python, SQL, and Jupyter (coursework)",
      "Tesla social media audit and content pillars (coursework)",
      "Sponsor pitch, market research, and Spotify market analysis (coursework)",
      "Marketing law, contracts, and AI-use disclosure drafting (coursework)",
      "Sports For the World\u2019s Children website build (coursework)",
    ],
    href: COURSEWORK_DRIVE_URL,
    hrefLabel: "Open coursework folder",
    visual: "/work/coursework.svg",
    story: {
      lede: "A clean page is half the job. Knowing whether a change worked, and what a click should cost, is the other half.",
      friction:
        "Design without a baseline turns into a guess. I wanted practice measuring pricing, campaigns, and research next to the tools I already ship.",
      shipped:
        "Named artifacts, not a generic class list. Google Ads Search certification earned Dec 2026. A Forge Nutrition analytics report on 3,224 real transactions found paid search converting at 5.94% against 12.45% non-paid, with about 60% abandoning before billing. Coursework proposals and blueprints cover a Logitech G 90-day Search plan, a Wooting campaign brief, a Credit Karma display plan, and a Netflix GA4 and Mixpanel measurement blueprint, plus local SEO citations, A/B testing in Python and SQL, a Tesla social audit, sponsor research, and marketing law. Brands named here are coursework subjects, not clients, and modeled numbers are labeled as models.",
      decisions: [
        {
          title: "Name the artifacts",
          body: "A pricing experiment and an AI evaluation study are easier to judge than a course catalog.",
        },
        {
          title: "Label it as schoolwork",
          body: "This is the measurement practice behind the live projects, not client revenue. Academic brand studies stay labeled academic.",
        },
        {
          title: "Bring it into client work",
          body: "Start with a baseline, then decide what to fix. Do not promise a sales number you have not measured.",
        },
      ],
      changed:
        "A practical research base for a 2027 Digital Marketing degree, sitting next to the live tools instead of in a separate folder nobody opens.",
      next: "Bring paid-search structure, GA4 funnel checks, and local citation audits into Serrano Signal Discovery work, measured before anything is promised.",
    },
  },
  {
    slug: "gon",
    title: "Gon (This Portfolio)",
    summary:
      "A desktop-style portfolio with movable windows, a centered stage, and a guide that answers from this site only.",
    metric: "Archive · desktop layout · portfolio guide",
    tags: ["Portfolio", "Web design", "Guide", "Accessibility"],
    status: "Archive",
    story: {
      lede: "Most portfolios are either a generic grid or a slow animation that hides the work.",
      friction:
        "I wanted personality and a calm desktop feel, with a path to live proof in one click for a founder, recruiter, or first-time visitor.",
      shipped:
        "A workspace with a centered overview, movable windows, Light and Dark themes, quick search, a printable resume, and Gon, who answers only from the facts on this site, including the Serrano Signal offer.",
      decisions: [
        {
          title: "Answers stay inside the portfolio",
          body: "Gon does not invent rates, employers, or projects that are not written here. Prices come from one offer source.",
        },
        {
          title: "One job per area",
          body: "The stage sells the offer and the proof. The windows hold the depth.",
        },
        {
          title: "Readable in both themes",
          body: "High contrast, keyboard access, and Google Analytics 4 page views and action events with no personal information in events, honoring Do Not Track and Global Privacy Control.",
        },
      ],
      changed: "The site shows how I organize a problem before you open a case study.",
      next: "Add short walkthrough clips as the live tools change.",
    },
  },
];

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);

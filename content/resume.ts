import { offer, pricingLine } from "./offer";

export const COURSEWORK_DRIVE_URL =
  "https://drive.google.com/drive/folders/1AfJnpBCX5Hzrl5Hhd2CkwcL5VpwuVbwJ?usp=sharing";

export const skillGroups: { label: string; skills: string[] }[] = [
  {
    label: "Build",
    skills: ["Next.js", "React", "TypeScript", "Firebase", "Python", "SQL"],
  },
  {
    label: "Design and product",
    skills: ["Product discovery", "Workflow design", "Web and interface design", "Figma"],
  },
  {
    label: "Digital marketing and data",
    skills: [
      "GA4 and Mixpanel analytics, KPI and SMART goal reporting",
      "A/B testing with Python and SQL",
      "Local SEO and citations strategy",
      "Campaign development and social media strategy",
      "Excel and Power BI dashboards",
      "Sponsor and market research, personal branding",
    ],
  },
];

export const certifications: { credential: string; org: string; detail: string }[] = [
  {
    credential: "CS50P",
    org: "Harvard / edX",
    detail: "Programming with Python.",
  },
  {
    credential: "Google Cybersecurity",
    org: "Coursera",
    detail: "Security fundamentals, risk, and network defense basics.",
  },
];

export const selectedWork: { title: string; detail: string; href?: string }[] = [
  {
    title: "Demo Drive Hub",
    detail:
      "Shared vehicle demo booking app, piloted at one Orlando location and presented to two more. 147 drives in about 6 weeks, 15 advisors onboarded in 2 weeks, zero reported double-bookings, booking cut from 3 to 5 minutes to 30 to 60 seconds.",
    href: "https://demo-tracker-studio.vercel.app/",
  },
  {
    title: "Virtual Office",
    detail:
      "Private Serrano Signal operations dashboard for clients, projects, and daily work. Public demo on sample data, public code on GitHub.",
    href: "https://github.com/marcoserrano21/virtual-office",
  },
  {
    title: "RealCost",
    detail:
      "Live price-to-hours calculator. Exact wage stays on the device, share links carry the price plus an approximate hours band, no account required.",
    href: "https://realcost-xi.vercel.app/",
  },
  {
    title: "Locked-In",
    detail: "Offline daily focus app with Today, Proof, and Profile views. No account required.",
    href: "https://locked-in-marco.vercel.app/",
  },
];

export const resume = {
  name: "Marco Serrano",
  location: "Orlando, Florida",
  email: offer.email,
  linkedin: "https://www.linkedin.com/in/marco-serrano25/",
  courseworkUrl: COURSEWORK_DRIVE_URL,
  targetRoles:
    "Target roles: UI/UX, product, and digital marketing strategist. B.S. Digital Marketing expected 2027.",
  summary:
    "Founder of Serrano Signal, a UI/UX, product, and digital marketing studio for freelancers, makers, small shops and brands, startups, and creators, in Orlando and remote. I spot where a workflow wastes people's time, turn that into a smaller tool or a clearer page, and stay with it until the team actually uses it.",
  skillGroups,
  skills: skillGroups.map((group) => `${group.label}: ${group.skills.join(", ")}`),
  selectedWork,
  certifications,
  experience: [
    {
      role: "Founder, Serrano Signal",
      org: "UI/UX, product, and digital marketing studio",
      place: "Orlando, FL and remote",
      dates: "Present",
      points: [
        `Sprints: ${pricingLine}`,
        "Built Virtual Office, the private operations dashboard the studio runs on, with a public sample-data demo and public code.",
      ],
    },
    {
      role: "Customer Experience Advisor",
      org: "EV & Automotive Retail Operations",
      place: "Orlando, FL",
      dates: "Aug 2025 to present",
      points: [
        "Designed and shipped Demo Drive Hub, a shared booking and vehicle checkout app that replaced a manual floor whiteboard.",
        "Piloted it at one Orlando location, onboarded 15 advisors in 2 weeks, and presented it to two more locations.",
        "Logged 147 demo drives in about six weeks with zero reported double-bookings. Booking fell from 3 to 5 minutes to 30 to 60 seconds, about a 50% cut in demo-drive admin time. Drives actually averaged 57 minutes vs the assumed 30.",
      ],
    },
    {
      role: "Operations & Administrative Coordinator",
      org: "Engineering & Materials Testing Lab",
      place: "Orlando, FL",
      dates: "Sep 2023 to Jun 2025",
      points: [
        "Coordinated 100+ monthly projects that had been stuck in slow, manual lab reporting.",
        "Built Excel dashboards for a five-person team and cut repetitive reporting by about 20%.",
        "Standardized entry for 70+ monthly samples so the team could see status without hunting through scattered logs.",
      ],
    },
    {
      role: "Operations Support",
      org: "Design Studio",
      place: "Orlando, FL",
      dates: "Aug 2022 to Sep 2023",
      points: [
        "Digitized 300+ project documents and cut retrieval time by about 30%.",
        "Kept design software running for the studio and coordinated deadlines for 10+ architects.",
      ],
    },
    {
      role: "Lead Consultant",
      org: "Commercial Print & Retail Operations",
      place: "Orlando, FL",
      dates: "Aug 2018 to Jul 2022",
      points: [
        "Tracked weekly store performance and customer follow-ups with practical floor systems.",
        "Helped lift repeat client retention by about 25% and store sales by about 15% through faster turnaround and cleaner handoffs.",
      ],
    },
  ],
  education: [
    {
      credential: "B.S. Digital Marketing",
      org: "",
      dates: "Expected 2027",
      detail:
        "Coursework includes a GA4 and Mixpanel analytics blueprint with KPI and SMART goals, A/B testing in Python and SQL, a local SEO citations strategy, online campaign development, social media strategy with buyer personas, an affiliate marketing business plan, a psychological audit of five AI SaaS landing pages, sponsor pitch research, marketing law and contracts, and an analytics optimization report. Academic work, labeled as coursework.",
    },
    {
      credential: "Business Certificate",
      org: "",
      dates: "May 2025",
      detail: "Business management, marketing, data reporting, and business law.",
    },
    {
      credential: "CS50P",
      org: "Harvard / edX",
      dates: "",
      detail: "Programming with Python.",
    },
    {
      credential: "Google Cybersecurity",
      org: "Coursera",
      dates: "",
      detail: "Security fundamentals, risk, and network defense basics.",
    },
  ],
};

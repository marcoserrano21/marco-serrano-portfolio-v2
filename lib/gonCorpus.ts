import { conversation, desktopNotes } from "@/content/conversation";
import { founding, offer, offerTermsLine, pricingLine, processLine, sprintInclusionsLine, sprints } from "@/content/offer";
import { projects } from "@/content/projects";
import { certifications, COURSEWORK_DRIVE_URL, resume, skillGroups } from "@/content/resume";
import type { GonChunk } from "./gonBrain";

// Gon knowledge corpus, derived at import time from the same content
// sources the pages render. No second copy of any fact: edit projects.ts,
// offer.ts, resume.ts, or conversation.ts and Gon knows it on next build.
// Prices, timelines, and the contact pair come only from offer.ts.

const brief = { href: offer.emailHref, hrefLabel: "Email Marco" };
const book = { href: offer.calendlyUrl, hrefLabel: "Book a 30-min call" };
const META_NODE_IDS = new Set(["start", "fallback", "returning", "thanks", "work", "services", "personal"]);

// Keep Gon speaking about Marco in one warm, consistent third-person voice
// even when deriving corpus chunks from Marco's first-person notes/resume.
function toThirdPersonMarco(raw: string): string {
  return raw
    .replace(/\bI am Marco Serrano\b/g, "Marco Serrano is")
    .replace(/\bI am Filipino\b/g, "He is Filipino")
    .replace(/\bI am working\b/g, "He is working")
    .replace(/\bI am\b/g, "He is")
    .replace(/\bI'm\b/g, "He is")
    .replace(/\bI've\b/g, "He has")
    .replace(/\bI spot\b/g, "He spots")
    .replace(/\bI built\b/g, "He built")
    .replace(/\bI designed\b/g, "He designed")
    .replace(/\bI wrote\b/g, "He wrote")
    .replace(/\bI wanted\b/g, "He wanted")
    .replace(/\bI stopped\b/g, "He stopped")
    .replace(/\bI noticed\b/g, "He noticed")
    .replace(/\bI like\b/g, "He likes")
    .replace(/\bI live\b/g, "He lives")
    .replace(/\bI watch\b/g, "He watches")
    .replace(/\bI play\b/g, "He plays")
    .replace(/\bI work\b/g, "He works")
    .replace(/\bI plan\b/g, "He plans")
    .replace(/\bI tested\b/g, "He tested")
    .replace(/\bI committed\b/g, "He committed")
    .replace(/\bI approach\b/g, "He approaches")
    .replace(/\bI promise\b/g, "He promises")
    .replace(/\bI keep\b/g, "He keeps")
    .replace(/\bI want\b/g, "He wants")
    .replace(/\bI do not\b/g, "He does not")
    .replace(/\bI have not\b/g, "he has not")
    .replace(/\bI have\b/g, "he has")
    .replace(/\bI stay\b/g, "he stays")
    .replace(/\bMy path\b/g, "His path")
    .replace(/\bMy week\b/g, "His week")
    .replace(/\bmy girlfriend\b/g, "his girlfriend")
    .replace(/\bmy family\b/g, "his family")
    .replace(/\bmy week\b/g, "his week")
    .replace(/\bmy own work\b/g, "his own work")
    .replace(/\bmy private\b/g, "his private")
    .replace(/\bMine happens\b/g, "His happens")
    .replace(/\bwhich is me\b/g, "which is him")
    .replace(/\btrusting me\b/g, "trusting him")
    .replace(/\bstuck with me\b/g, "stuck with him")
    .replace(/\bwhat I actually\b/g, "what he actually")
    .replace(/\bhow I see\b/g, "how he sees")
    .replace(/\bhow I build\b/g, "how he builds")
    .replace(/\bhow I organize\b/g, "how he organizes")
    .replace(/\btools I design\b/g, "tools he designs")
    .replace(/\btools I already\b/g, "tools he already")
    .replace(/\bI reply\b/g, "He replies")
    .replace(/\bwith me\b/g, "with him")
    .replace(/\bfor me\b/g, "for him")
    .replace(/\bI\b(?=\s+(?:turn|stay|spot|can|will|was|were|did|also|still|often|usually|always|never|listen|rotate|just|got|had|used|found|made|took|ran|ship|shipped|move|moved|think|feel|felt|help|helped|lead|led|check|measure|measured|start|started|end|ended|need|needed|try|tried|open|opened|send|sent|pick|picked|drop|dropped|add|added|cut|put|run|see|saw|know|knew|say|said|go|went|come|came|get|got|bring|brought|give|gave|use|used|leave|left|talk|talked|tell|told|ask|asked|read|show|showed|spend|spent|build|design|write|notice|stop|live|watch|play|work|plan|test|commit|approach|promise|keep|want|have|do|am|be|cannot|could|would|should|don't|didn't|won't|can't)\b)/g, "he")
    .replace(/\bmy\b/g, "his")
    .replace(/\bMy\b/g, "His")
    .replace(/\b([.!?]\s+)he\b/g, (_, p) => `${p}He`);
}

function offerChunks(): GonChunk[] {
  const chunks: GonChunk[] = [
    {
      id: "offer-pricing",
      topic: "services",
      standalone: true,
      title: "Serrano Signal pricing",
      text: [
        `${pricingLine} Discovery is the recommended starting point.`,
        "Discovery covers an audit of one flow, a marketing check, a clickable preview of the key fix, and a fix plan. Design covers wireframes, a clickable prototype, and build-ready specs. Launch covers production build, QA, client-owned hosting, domain connection, and source handoff.",
        `${offer.terms.paymentSummary} ${offer.terms.summary}`,
        `${offer.terms.carePlanLabel} ${offer.terms.textBackAddonLabel}`,
        `${offer.terms.previewPlusPlanLabel} ${offer.terms.deliveryGuaranteeLabel} ${offer.terms.leakSnapshotLabel}`,
      ].join("\n\n"),
      keywords: ["price", "pricing", "cost", "rate", "budget", "quote", "how much", "sprints", "charge", "included", "inclusions", "what do i get", "guarantee", "care plan", "text-back", "text back", "missed call", "leak snapshot", "preview-plus-plan"],
      facets: ["price", "payment", "revisions"],
      ...brief,
    },
    {
      id: "offer-scorecard",
      topic: "services",
      title: "Honest scorecard",
      text: "Serrano Signal publishes its numbers at /scorecard/, dated and updated weekly. As of December 28, 2026: 7 businesses contacted, 1 reply, 0 calls booked, 0 clients, $0 collected, 3 founding spots open, and 7 concept demos built, labeled concept. Zero clients is stated plainly, not hidden. Concept proof across categories lives at /proof/.",
      keywords: ["scorecard", "clients", "how many clients", "results", "proof", "track record", "revenue", "zero clients", "founding spots"],
      facets: ["price"],
      href: "/scorecard/",
      hrefLabel: "See the honest scorecard",
    },
    {
      id: "offer-inclusions",
      topic: "services",
      title: "Sprint deliverables and inclusions",
      text: `${sprintInclusionsLine} ${offer.terms.revisionLabel}, plus ${offer.terms.bugFixLabel.toLowerCase()}.`,
      keywords: ["deliverables", "inclusions", "scope", "included"],
      facets: ["revisions"],
      ...brief,
    },
    {
      id: "offer-founding",
      topic: "services",
      title: "Founding Client Discovery",
      text: `${founding.summary} Includes ${sprints[0].includes}. Terms: ${offer.terms.paymentLabel}, ${offer.terms.revisionLabel.toLowerCase()}, and ${offer.terms.bugFixLabel.toLowerCase()}. Want one built for your business? Start with Founding Client Discovery, ${founding.priceLabel}.`,
      keywords: ["founding", "first 3", "three", "offer", "discount", "discovery", "founding client discovery", "spots"],
      facets: ["price"],
      ...brief,
    },
    {
      id: "offer-process",
      topic: "services",
      title: "How Marco works (Discovery process)",
      text: `Discovery starts by watching where your flow wastes time or loses people, before anyone builds the wrong thing. It runs ${founding.timelineLabel} and gives you a clear fix list, a clickable working preview, and ${offer.terms.walkthroughLabel}. ${processLine} If you want to keep going, Design and Launch are priced up front with no mystery quotes.`,
      keywords: ["process", "approach", "how do you work", "how does it work", "steps", "get started", "start a project", "bottleneck"],
      facets: ["timeline"],
      ...brief,
    },
    {
      id: "offer-teardown",
      topic: "services",
      title: "Sample Discovery teardown",
      text: `A sample Discovery teardown for a fictional home-cleaning business lives at /teardown/ on this site, labeled as a sample the whole way through. It shows the bottleneck, the marketing audit, the clickable working preview, ${offer.terms.walkthroughLabel}, and what to measure, with no invented client results and no rankings or traffic promised. Discovery is ${founding.regularPriceLabel}, or ${founding.priceLabel} for the first ${founding.spots} clients, over ${founding.timelineLabel}.`,
      keywords: ["teardown", "sample", "example", "audit", "deliverable", "discovery", "fictional"],
      facets: ["price"],
      href: "/teardown/",
      hrefLabel: "See the sample teardown",
    },
    {
      id: "offer-timeline",
      topic: "services",
      title: "Sprint timelines",
      text: `Discovery runs ${sprints[0].timelineLabel}. Design runs ${sprints[1].timelineLabel}. Launch runs ${sprints[2].timelineLabel}. Exact dates are confirmed after kickoff.`,
      keywords: ["timeline", "how long", "turnaround", "duration", "when", "weeks", "days", "fast"],
      facets: ["timeline"],
      ...brief,
    },
    {
      id: "offer-payment",
      topic: "services",
      title: "Payment terms",
      text: `${offer.terms.paymentSummary} Discovery also carries the ${offer.terms.upgradeCreditLabel}.`,
      keywords: ["pay", "payment", "upfront", "invoice", "deposit", "stripe", "credit", "50/50", "upgrade"],
      facets: ["payment"],
      ...brief,
    },
    {
      id: "offer-revisions",
      topic: "services",
      title: "Revisions and support",
      text: `Every sprint includes ${offer.terms.revisionLabel.toLowerCase()} and ${offer.terms.bugFixLabel.toLowerCase()}. One consolidated round keeps feedback in one place instead of scattered across threads.`,
      keywords: ["revisions", "revision", "changes", "bug fix", "support", "warranty", "fixes"],
      facets: ["revisions"],
      ...brief,
    },
    {
      id: "offer-availability",
      topic: "services",
      title: "Availability",
      text: offer.availability.summary,
      keywords: ["available", "availability", "calls", "async", "reply", "hours", "response", "office hours"],
      facets: ["availability"],
      ...book,
    },
    {
      id: "offer-contact",
      topic: "contact",
      title: "Contact Marco",
      text: `Email Marco at ${offer.email}, or book 30 minutes at ${offer.calendlyLabel}. ${offer.availability.asyncLabel}.`,
      keywords: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call", "talk"],
      facets: ["contact"],
      ...book,
    },
    {
      id: "offer-audience",
      topic: "business",
      standalone: true,
      title: "Who Serrano Signal is for",
      text: `Serrano Signal is built for ${offer.audience}. ${offer.disciplines}, from Orlando and remote. Discovery is the recommended starting point, and Marco runs the client calls himself.`,
      keywords: ["who for", "startups", "creators", "small business", "hire", "services"],
      facets: [],
      href: "/promise/",
      hrefLabel: "See pricing & written promise",
    },
    {
      id: "offer-handoff-care",
      topic: "services",
      title: "Launch handoff and Care Plan",
      text: `${offer.terms.handoffLabel} ${offer.terms.carePlanLabel}`,
      keywords: ["handoff", "own", "ownership", "domain", "hosting", "source", "files", "care plan", "maintenance", "monthly", "subscription", "cancel", "self-manage", "after launch", "support plan"],
      facets: ["payment"],
      ...brief,
    },
    {
      id: "offer-calls",
      topic: "services",
      title: "Who runs the calls",
      text: `${processLine} ${offer.availability.summary}`,
      keywords: ["who runs", "calls", "kickoff", "walkthrough", "close call", "meet", "talk to marco", "recorded", "recording"],
      facets: ["availability"],
      ...book,
    },
    {
      id: "offer-overview",
      topic: "business",
      standalone: true,
      title: "Serrano Signal",
      text: [
        `Serrano Signal is ${offer.owner}'s UI/UX, product, and digital marketing studio for ${offer.audience} in Orlando and remote. The focus is simple: spot where customers hesitate or drop off in a real booking or site flow, then build the smaller, clearer fix.`,
        "Every project starts with a short Discovery sprint (audit of one flow, marketing check, and a clickable working preview of the key fix) before anyone builds the wrong thing. Marco runs the calls himself, and you own your hosting, domain, and source files. Want the exact prices and written terms, or a sample teardown?",
      ].join("\n\n"),
      keywords: ["serrano signal", "business", "orlando business", "small business", "services", "freelance", "studio", "offer", "website", "redesign", "mvp", "hire", "what do you do"],
      facets: [],
      href: "/promise/",
      hrefLabel: "See pricing & written promise",
    },
  ];
  for (const sprint of sprints) {
    chunks.push({
      id: `sprint-${sprint.id}`,
      topic: `sprint-${sprint.id}`,
      title: `${sprint.name} sprint`,
      text:
        `${sprint.name} is ${sprint.priceLabel} over ${sprint.timelineLabel}. ${sprint.summary}` +
        (sprint.id === "discovery"
          ? ` Founding Client Discovery: ${founding.priceLabel} (regular ${founding.regularPriceLabel}, first ${founding.spots} clients).`
          : "") +
        (sprint.id === "design"
          ? ` Discovery carries the ${offer.terms.upgradeCreditLabel}.`
          : "") +
        ` Terms: ${offer.terms.paymentLabel}, ${offer.terms.revisionLabel.toLowerCase()}, and ${offer.terms.bugFixLabel.toLowerCase()}.`,
      keywords: [sprint.name, "sprint", "price", "timeline", sprint.id],
      facets: ["price", "timeline"],
      ...brief,
    });
  }
  return chunks;
}

function projectChunks(): GonChunk[] {
  const chunks: GonChunk[] = [
    {
      id: "work-overview",
      topic: "work",
      standalone: true,
      title: "Shipped work and projects",
      text: "Start with Demo Drive Hub, the whiteboard fix people adopted. Virtual Office, RealCost, and Locked-In are shipped tools too. Concept Demos are concepts, not clients; coursework is labeled coursework; Easy Mode (killed concept, kept as portfolio proof only, sample data, not a live or selected product). Which one sounds like your problem?",
      keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
      facets: ["metrics"],
    },
    {
      id: "coursework-overview",
      topic: "coursework",
      title: "Digital marketing coursework",
      text: "Marco is a growth-minded digital marketer earning a B.S. in Digital Marketing, expected 2027, after a Business Certificate in May 2025. Coursework includes GA4 and Mixpanel analytics with KPI and SMART goals, A/B testing in Python and SQL, local SEO citations strategy, campaign development, social media strategy, an affiliate marketing business plan, and a psychological audit of five AI SaaS landing pages. Academic work, not client results.",
      keywords: ["coursework", "digital marketing", "ga4", "mixpanel", "analytics", "seo", "ab", "degree", "school", "academic", "affiliate", "personas"],
      facets: ["metrics"],
      slug: "coursework",
      href: COURSEWORK_DRIVE_URL,
      hrefLabel: "Open coursework folder",
    },
  ];
  for (const project of projects) {
    const base = {
      topic: project.slug,
      slug: project.slug,
      href: project.href,
      hrefLabel: project.hrefLabel ?? (project.href ? "View live" : undefined),
    };
    chunks.push({
      ...base,
      id: `${project.slug}-overview`,
      title: project.title,
      text: `${project.summary} ${project.metric}.`,
      keywords: [project.title, ...project.tags, project.status ?? ""],
      facets: project.slug === "virtual-office" || project.slug === "realcost" ? ["privacy"] : ["metrics"],
    });
    chunks.push({
      ...base,
      id: `${project.slug}-story`,
      title: `${project.title}: what shipped`,
      text: toThirdPersonMarco(`${project.story.friction} ${project.story.shipped}`),
      keywords: [project.title, "built", "shipped", "how"],
      facets: ["metrics"],
    });
    chunks.push({
      ...base,
      id: `${project.slug}-changed`,
      title: `${project.title}: results`,
      text: toThirdPersonMarco(project.story.changed),
      keywords: [project.title, "results", "metrics", "impact", "changed"],
      facets: ["metrics"],
    });
    for (const decision of project.story.decisions) {
      chunks.push({
        ...base,
        id: `${project.slug}-${decision.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: `${project.title}: ${decision.title}`,
        text: toThirdPersonMarco(decision.body),
        keywords: [project.title, decision.title, "decision", "why", "privacy", "private"],
        facets: ["privacy", "metrics"],
      });
    }
    if (project.artifacts?.length) {
      chunks.push({
        ...base,
        id: `${project.slug}-artifacts`,
        title: `${project.title}: artifacts`,
        text: `Named academic artifacts: ${project.artifacts.join(", ")}. Academic work, labeled as schoolwork, not client revenue.`,
        keywords: ["coursework", "academic", "seo", "affiliate", "personas", "artifacts"],
        facets: ["metrics"],
      });
    }
    if (project.demos?.length) {
      for (const demo of project.demos) {
        chunks.push({
          topic: project.slug,
          slug: project.slug,
          href: demo.href,
          hrefLabel: `Open ${demo.name} demo`,
          id: `${project.slug}-${demo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          title: `${demo.name} (concept demo)`,
          text: `${demo.name} (${demo.area}). Speculative concept demo with sample data labeled, not a client, no endorsement, no results claimed. Friction found: ${demo.friction} Demo fix: ${demo.fix}`,
          keywords: ["concept demo", "spec demo", "spec demos", demo.name, demo.area, "booking", "sample data"],
          facets: ["privacy", "metrics"],
        });
      }
    }
  }
  return chunks;
}

function resumeChunks(): GonChunk[] {
  const chunks: GonChunk[] = [
    {
      id: "resume-summary",
      topic: "resume",
      title: "About Marco",
      text: toThirdPersonMarco(resume.summary),
      keywords: ["marco", "about", "background", "who", "story", "resume", "cv"],
    },
    {
      id: "resume-skills",
      topic: "resume",
      title: "Skills and stack",
      text: skillGroups.map((g) => `${g.label}: ${g.skills.join(", ")}`).join(". ") + ".",
      keywords: ["skills", "stack", "tools", "figma", "next.js", "react", "typescript", "python", "sql"],
    },
    {
      id: "resume-certs",
      topic: "resume",
      title: "Certifications",
      text: certifications.map((c) => `${c.credential} (${c.org}): ${c.detail}`).join(" "),
      keywords: ["certifications", "cs50p", "cybersecurity", "credentials", "resume"],
    },
  ];
  for (const job of resume.experience) {
    chunks.push({
      id: `resume-${job.role.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      topic: "resume",
      title: `${job.role}, ${job.org}`,
      text: `${job.role} at ${job.org}, ${job.place}, ${job.dates}. ${job.points.join(" ")}`,
      keywords: ["experience", "career", "job", "resume", job.role, job.org],
      facets: ["metrics"],
    });
  }
  for (const edu of resume.education) {
    const meta = [edu.org, edu.dates]
      .filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx)
      .join(", ");
    chunks.push({
      id: `edu-${edu.credential.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      topic: "coursework",
      title: meta ? `${edu.credential} (${meta})` : edu.credential,
      text: `${edu.credential}${meta ? `, ${meta}` : ""}. ${edu.detail}`,
      keywords: ["education", "degree", "school", edu.credential],
    });
  }
  return chunks;
}

function notesChunks(): GonChunk[] {
  const chunks: GonChunk[] = [];
  for (const note of desktopNotes) {
    let heading = note.title;
    note.blocks.forEach((block, i) => {
      if (block.kind === "heading") heading = block.text;
      else {
        chunks.push({
          id: `note-${note.id}-${i}`,
          topic: note.id === "services" ? "services" : "about",
          title: `${note.title}: ${heading}`,
          text: toThirdPersonMarco(block.text),
          keywords: [note.title, heading],
          facets: note.id === "services" ? ["price", "timeline", "payment"] : [],
        });
      }
    });
  }
  for (const node of Object.values(conversation)) {
    if (META_NODE_IDS.has(node.id)) continue;
    const text = node.messages
      .filter((m): m is Extract<typeof m, { kind: "text" }> => m.kind === "text")
      .map((m) => m.text)
      .join(" ");
    if (text) {
      chunks.push({
        id: `node-${node.id}`,
        topic: node.id,
        title: `Gon: ${node.id}`,
        text,
        keywords: [node.id.replace(/-/g, " ")],
      });
    }
  }
  return chunks;
}

function personalChunks(): GonChunk[] {
  return [
    {
      id: "personal-who-is-marco",
      topic: "personal",
      standalone: true,
      title: "Who is Marco Serrano",
      text: [
        "Marco Serrano is the designer and digital marketer behind Serrano Signal in Orlando. Born in the Philippines, with family in California, he moved from California to Florida in 2021 to reset and focus on building simpler tools.",
        "He lives in Orlando, Florida with his girlfriend, his dog Penny, and two cats, Pixel and Spock. His favorite food is any Filipino food, and his favorite place is home, plus seriously Hawai'i because he felt like he belonged there.",
        "By day he works as a customer experience advisor at a major EV company in Orlando. Off the clock: favorite anime is Hunter x Hunter (yes, that is why I am Gon), alongside Jujutsu Kaisen, One Punch Man, and Code Geass. He roots for the LA Lakers, 49ers, and Paper Rex, and plays Valorant, Marvel Rivals, and CS:GO.",
        "Design taste is minimalist, music spans across decades, and his work through Serrano Signal focuses on turning clunky flows into calm ones. Curious about any part of that, or want to see what he has built?",
      ].join("\n\n"),
      keywords: ["who is marco", "about marco", "marco serrano", "who is he", "bio", "introduce", "personal"],
    },
    {
      id: "personal-girlfriend",
      topic: "girlfriend",
      title: "Marco's girlfriend and home life",
      text: "Marco lives in Orlando, Florida with his girlfriend, dog Penny, and cats Pixel and Spock. I keep her privacy respected and skip inventing details I do not have, so what I can share is the home life around them: home is his favorite place, Filipino food is always on the table, and music across decades runs in the background.",
      keywords: ["girlfriend", "partner", "dating", "relationship", "live with", "home life"],
      facets: ["home"],
    },
    {
      id: "personal-pets",
      topic: "pets",
      standalone: true,
      title: "Marco's pets",
      text: "Penny the dog, plus Pixel and Spock the cats. That is Marco's three-pet crew at home in Orlando, Florida.",
      keywords: ["pet", "pets", "animals", "penny", "pixel", "spock", "dog", "cats"],
      facets: ["pets"],
    },
    {
      id: "personal-dog",
      topic: "pets",
      title: "Marco's dog",
      text: "Marco's dog is named Penny.",
      keywords: ["dog", "penny", "pet", "pets"],
      facets: ["pets"],
    },
    {
      id: "personal-cats",
      topic: "pets",
      title: "Marco's cats",
      text: "Marco's two cats are named Pixel and Spock.",
      keywords: ["cat", "cats", "pixel", "spock", "pet", "pets"],
      facets: ["pets"],
    },
    {
      id: "location-remote",
      topic: "home",
      title: "Where Marco lives and works",
      text: "Marco lives in Orlando, Florida with his girlfriend, dog Penny, and cats Pixel and Spock. Serrano Signal works in Orlando and remote, so local clients can meet when it helps and everyone else works async. He moved from California to Florida in 2021.",
      keywords: ["orlando", "florida", "remote", "girlfriend", "partner", "home", "lives", "based", "california", "2021"],
      facets: ["home"],
    },
    {
      id: "personal-origin",
      topic: "origin",
      title: "Marco's background and birthplace",
      text: "Marco was born in the Philippines. He is Filipino, his family is in California, and he moved from California to Florida in 2021.",
      keywords: ["birthplace", "born", "origin", "from", "hometown", "filipino", "philippines", "california", "florida", "2021"],
      facets: ["origin"],
    },
    {
      id: "personal-place",
      topic: "origin",
      title: "Marco's favorite place",
      text: "Marco's favorite place is home. Seriously, Hawai'i, because he felt like he belonged there. He lives in Orlando, Florida with his girlfriend.",
      keywords: ["favorite place", "place", "travel", "city", "hawaii", "hawai'i", "home", "belonged"],
      facets: ["origin"],
    },
    {
      id: "personal-anime",
      topic: "anime",
      title: "Marco's favorite anime",
      text: "Marco's favorite anime is Hunter x Hunter, which is why his portfolio helper is named Gon. His rotation also includes Jujutsu Kaisen, One Punch Man, and Code Geass.",
      keywords: ["anime", "favorite anime", "jujutsu kaisen", "hunter x hunter", "one punch man", "code geass", "shows", "why gon", "hxh", "jjk", "opm"],
      facets: ["anime"],
    },
    {
      id: "personal-teams",
      topic: "teams",
      title: "Marco's teams",
      text: "Marco roots for the LA Lakers, the 49ers, and Paper Rex.",
      keywords: ["team", "teams", "sports", "la lakers", "lakers", "49ers", "niners", "paper rex", "prx", "esports"],
      facets: ["teams"],
    },
    {
      id: "personal-games",
      topic: "games",
      title: "Marco's games",
      text: "Marco plays Valorant, Marvel Rivals, and CS:GO.",
      keywords: ["game", "games", "gaming", "valorant", "marvel rivals", "cs:go", "csgo", "val"],
      facets: ["games"],
    },
    {
      id: "personal-food",
      topic: "food",
      title: "Marco's favorite food",
      text: "Marco's favorite food is any Filipino food. Born in the Philippines, so he comes by it honestly.",
      keywords: ["food", "favorite food", "eat", "meal", "dish", "cuisine", "snack", "filipino food"],
      facets: ["food"],
    },
    {
      id: "personal-dayjob",
      topic: "day-job",
      title: "Marco's day job",
      text: "By day, Marco works as a customer experience advisor at a major EV company in Orlando. Seeing real customers hesitate and move through live booking flows every shift is basically everyday UX research. Outside shifts he runs Serrano Signal.",
      keywords: ["tesla", "advisor", "day job", "full time", "work"],
      facets: ["hobbies"],
    },
    {
      id: "personal-music",
      topic: "music",
      title: "Marco's music playlist",
      text: "Marco listens to music across decades. There is a five-track rotation in the top bar: The Marías, Malcolm Todd and Omar Apollo, A$AP Rocky, keshi, and Travis Scott. Open the track title up top to listen while you browse.",
      keywords: ["music", "playlist", "spotify", "song", "songs", "tracks", "marias", "keshi", "across decades"],
      facets: ["hobbies"],
    },
    {
      id: "personal-taste",
      topic: "hobbies",
      title: "Marco's design taste and hobbies",
      text: "Marco prefers minimalist design and listens to music across decades. Outside work he hangs out with Penny, Pixel, and Spock, watches the LA Lakers, 49ers, and Paper Rex, plays Valorant, Marvel Rivals, and CS:GO, and watches anime.",
      keywords: ["minimalist", "design taste", "aesthetic", "hobbies", "free time", "fun"],
      facets: ["hobbies"],
    },
    {
      id: "personal-joke",
      topic: "joke",
      title: "Gon tells a joke",
      text: 'A local website walks into a bar and says "Call [PHONE NUMBER]." The bartender says, "I would, but your contact flow left me on read."',
      keywords: ["joke", "funny", "laugh", "humor"],
      facets: ["smalltalk"],
    },
    {
      id: "personal-who-is-gon",
      topic: "greeting",
      title: "Who is Gon",
      text: "I am Gon, named after Marco's favorite anime, Hunter x Hunter. Think front desk, but honest. I only answer from facts on this portfolio, demos stay labeled as concepts, and I skip guessing when something is not here.",
      keywords: ["who are you", "what are you", "about gon", "are you ai", "are you a bot", "named gon"],
      facets: ["smalltalk"],
    },
    {
      id: "personal-greeting",
      topic: "greeting",
      title: "Hello from Gon",
      text: "Yo, welcome in. I am Gon, Marco's guide around here. Want the whiteboard story, the work he has shipped, or Marco himself? Pets, anime, teams, games, all fair game.",
      keywords: ["hello", "hey", "hi", "how are you", "yo", "morning", "evening"],
      facets: ["smalltalk"],
    },
  ];
}

// Gon never names Marco's employers. Generalized, not vague: the EV
// delivery context and advisor counts stay, company names do not.
// Site case studies keep their own copy; this scrub is Gon-only and
// covers chunks derived from projects/resume/notes too.
export function scrubEmployerNames(text: string): string {
  return text
    .replace(/\bTesla Advisor\b/g, "customer experience advisor at a major EV company")
    .replace(/\bTesla\b/g, "a major EV company")
    .replace(/\bFedEx( Office)?\b/g, "a national shipping and print retailer")
    .replace(/\bIntertek( PSI)?\b/g, "a testing and inspection firm")
    .replace(/\bKPMG\b/g, "a major accounting firm")
    .replace(/\bInnovations Design Group\b/g, "a design firm");
}

export const gonCorpus: GonChunk[] = [
  ...offerChunks(),
  ...projectChunks(),
  ...resumeChunks(),
  ...notesChunks(),
  ...personalChunks(),
].map((chunk) => ({
  ...chunk,
  title: scrubEmployerNames(chunk.title),
  text: scrubEmployerNames(chunk.text),
}));

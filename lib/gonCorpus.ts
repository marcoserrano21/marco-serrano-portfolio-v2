import { conversation, desktopNotes } from "@/content/conversation";
import { founding, getSprint, offer, sprints } from "@/content/offer";
import { projects } from "@/content/projects";
import { certifications, COURSEWORK_DRIVE_URL, resume, skillGroups } from "@/content/resume";
import type { GonChunk } from "./gonBrain";

// Gon knowledge corpus, derived at import time from the same content
// sources the pages render. No second copy of any fact: edit projects.ts,
// offer.ts, resume.ts, or conversation.ts and Gon knows it on next build.
// Prices, timelines, and the contact pair come only from offer.ts.

const brief = { href: offer.emailHref, hrefLabel: "Email Marco" };
const book = { href: offer.calendlyUrl, hrefLabel: "Book a 30-min call" };
const META_NODE_IDS = new Set(["start", "fallback", "returning", "thanks", "work", "services", "websites", "marketing", "analytics", "discovery", "guarantee", "personal", "marco-more", "studying", "get-first", "cost", "proof", "about"]);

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
        `Founding Client Discovery is ${founding.priceLabel} for the first ${founding.spots} clients. Regular price is ${founding.regularPriceLabel}. Half to start, half on delivery.`,
        `Design ${getSprint("design").priceLabel}. Launch ${getSprint("launch").priceLabel}. Optional Care $99/month, or $75 per small change.`,
      ].join("\n\n"),
      keywords: ["price", "pricing", "cost", "rate", "budget", "quote", "how much", "charge", "guarantee", "care plan", "text-back", "text back", "missed call"],
      facets: ["price", "payment", "revisions"],
      href: "/promise/",
      hrefLabel: "See full prices",
    },
    {
      id: "offer-scorecard",
      topic: "services",
      title: "Honest scorecard",
      text: "Real numbers, updated weekly. As of December 28, 2026: 7 contacted, 1 reply, 0 calls, 0 clients, $0 collected. Three founding spots open. Seven concept demos, labeled concept.",
      keywords: ["scorecard", "clients", "how many clients", "results", "proof", "track record", "revenue", "zero clients", "founding spots"],
      facets: ["price"],
      href: "/scorecard/",
      hrefLabel: "See the honest scorecard",
    },
    {
      id: "offer-proof",
      topic: "services",
      standalone: true,
      title: "Proof",
      text: [
        "Honest status first. Concepts labeled clearly.",
        "Demo Drive Hub: short pilot, less than a month, no longer in use. Outcome numbers are out until verified from records.",
        "Seven concept demos show the work. They are not clients or results.",
        "Maker and creator concept on the proof page, labeled concept, sample only.",
      ].join("\n\n"),
      keywords: ["proof", "examples", "concept demos", "results", "track record"],
      facets: ["metrics"],
      href: "/proof/",
      hrefLabel: "See proof page",
    },
    {
      id: "offer-promise",
      topic: "services",
      standalone: true,
      title: "Written promise",
      text: [
        "Every price in writing, before you pay.",
        "Discovery is $400 for the first 3 clients, then $600. Half to start, half on delivery.",
        "Preview in 7 days or the second half is waived. No ranking or booking promises.",
      ].join("\n\n"),
      keywords: ["promise", "written terms", "guarantee", "refund", "money back", "terms"],
      facets: ["price", "payment"],
      href: "/promise/",
      hrefLabel: "See full prices",
    },
    {
      id: "offer-orlando",
      topic: "business",
      standalone: true,
      title: "Orlando businesses",
      text: [
        "Websites, marketing, numbers, customer experience. Pick your door.",
        "Marco finds where customers give up, then shows a clickable fix.",
        "Discovery is $400 for the first 3 clients, in 7 to 10 days.",
      ].join("\n\n"),
      keywords: ["orlando", "orlando business", "local business", "shop", "salon", "cleaning", "detailing"],
      facets: ["price"],
      href: "/orlando/",
      hrefLabel: "Orlando businesses",
    },
    {
      id: "offer-websites",
      topic: "websites",
      standalone: true,
      title: "Websites",
      text: "A website that makes sense and looks legit. That is the bar. New build or redesign, clear prices, easy contact, phones first. Booking is one example path, never a promise.",
      keywords: ["website", "websites", "redesign", "web design", "site", "landing page", "ui ux", "product design"],
      facets: [],
      href: "/orlando/",
      hrefLabel: "Orlando businesses",
    },
    {
      id: "offer-marketing",
      topic: "marketing",
      standalone: true,
      title: "Marketing",
      text: "Marketing people can actually check. Google listing, reviews, search, and social, same facts everywhere. No ranking or booking promises, just fixes you can see.",
      keywords: ["marketing", "google listing", "reviews", "search", "social", "local seo", "ads"],
      facets: [],
      href: "/orlando/",
      hrefLabel: "Orlando businesses",
    },
    {
      id: "offer-analytics",
      topic: "analytics",
      standalone: true,
      title: "Analytics and numbers",
      text: "Numbers first. Opinions second. Marco counts what people actually do, where they stop or leave, then fixes one thing at a time.",
      keywords: ["analytics", "numbers", "data", "ga4", "measurement", "customer experience", "ai tools", "ai workflows"],
      facets: ["metrics"],
      href: "/proof/",
      hrefLabel: "See proof page",
    },
    {
      id: "offer-inclusions",
      topic: "services",
      title: "Sprint deliverables and inclusions",
      text: "Discovery: a clickable fix and plan in order. Design: page sketches and a clickable preview. Launch: your live site in accounts you own. One round of changes and 14-day bug fixes included.",
      keywords: ["deliverables", "inclusions", "scope", "included"],
      facets: ["revisions"],
      ...brief,
    },
    {
      id: "offer-founding",
      topic: "services",
      title: "Founding Client Discovery",
      text: "Founding Client Discovery is $400 for the first 3 clients, then $600. Same work, 7 to 10 days. Half to start, half on delivery. A spot is claimed on signed agreement or first payment.",
      keywords: ["founding", "first 3", "three", "offer", "discount", "discovery", "founding client discovery", "spots"],
      facets: ["price"],
      ...brief,
    },
    {
      id: "offer-process",
      topic: "services",
      title: "How Marco works (Discovery process)",
      text: "First, Marco checks where customers give up. In 7 to 10 days you get a clickable fix, a plan in order, and a recorded walkthrough. Marco runs the calls himself.",
      keywords: ["process", "approach", "how do you work", "how does it work", "steps", "get started", "start a project", "bottleneck"],
      facets: ["timeline"],
      ...brief,
    },
    {
      id: "offer-teardown",
      topic: "services",
      title: "Sample Discovery teardown",
      text: "A sample teardown for a fictional cleaning business lives at /teardown/, labeled sample throughout. No invented results. Discovery is $400 for the first 3 clients, then $600, in 7 to 10 days.",
      keywords: ["teardown", "sample", "example", "audit", "deliverable", "discovery", "fictional"],
      facets: ["price"],
      href: "/teardown/",
      hrefLabel: "See the sample teardown",
    },
    {
      id: "offer-timeline",
      topic: "services",
      title: "Sprint timelines",
      text: "Discovery takes 7 to 10 days. Design takes 14 to 21 days. Launch takes 14 days. Exact dates are set after we start.",
      keywords: ["timeline", "how long", "turnaround", "duration", "when", "weeks", "days", "fast"],
      facets: ["timeline"],
      ...brief,
    },
    {
      id: "offer-payment",
      topic: "services",
      title: "Payment terms",
      text: "Half to start, half on delivery, through Stripe Invoicing. Founding Client Discovery is $200 and $200. Discovery also gives a $400 credit toward Design only if booked within 30 days.",
      keywords: ["pay", "payment", "upfront", "invoice", "deposit", "stripe", "credit", "50/50", "upgrade"],
      facets: ["payment"],
      ...brief,
    },
    {
      id: "offer-revisions",
      topic: "services",
      title: "Revisions and support",
      text: "Each step includes one round of changes and 14-day bug-fix support. Send changes in one list, so nothing gets lost.",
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
      href: `mailto:${offer.email}`,
      hrefLabel: "Email Marco",
    },
    {
      id: "offer-audience",
      topic: "business",
      standalone: true,
      title: "Who Serrano Signal is for",
      text: "Marco helps freelancers, makers, small shops and brands, startups, and creators. Based in Orlando, Florida, working remote across the United States. Marco runs the calls himself.",
      keywords: ["who for", "freelancers", "makers", "small shops", "startups", "creators", "hire", "services"],
      facets: [],
      href: "/promise/",
      hrefLabel: "See pricing & written promise",
    },
    {
      id: "offer-handoff-care",
      topic: "services",
      title: "Launch handoff and Care Plan",
      text: "Your site and domain stay yours, in accounts you own. After launch, optional Care Plan is $99/month, cancel with 7 days notice. Or run it yourself for $0.",
      keywords: ["handoff", "own", "ownership", "domain", "hosting", "source", "files", "care plan", "maintenance", "monthly", "subscription", "cancel", "self-manage", "after launch", "support plan"],
      facets: ["payment"],
      ...brief,
    },
    {
      id: "offer-calls",
      topic: "services",
      title: "Who runs the calls",
      text: "Marco runs the calls himself: Sundays and Mondays, plus Tuesdays to Saturdays after 8:00 PM ET. Messages get a reply within 1 business day, Tuesday to Saturday.",
      keywords: ["who runs", "calls", "kickoff", "walkthrough", "close call", "meet", "talk to marco", "recorded", "recording"],
      facets: ["availability"],
      ...book,
    },
    {
      id: "offer-platform",
      topic: "websites",
      standalone: true,
      title: "Already using a booking platform",
      text: "Keep your current setup if it works. Marco will not pitch replacing a system that already fills your calendar. He fixes around it: website, prices, reviews, Google listing. Replace only if he can prove better.",
      keywords: ["fresha", "booksy", "vagaro", "square", "calendly", "shopify", "wix", "booking platform", "already use", "already have booking", "already using", "keep our system", "replace our system"],
      facets: [],
      href: "/orlando/",
      hrefLabel: "Orlando businesses",
    },
    {
      id: "offer-overflow",
      topic: "business",
      standalone: true,
      title: "Overflow help for agencies and designers",
      text: "Yes, overflow help exists. Marco builds a white-label clickable demo, you keep the client relationship. Scope and price in writing before work starts. No poaching your client.",
      keywords: ["white label", "white-label", "overflow", "agency", "agencies", "subcontract", "partner demo", "for my client"],
      facets: [],
      ...brief,
    },
    {
      id: "offer-creator-marketing",
      topic: "marketing",
      standalone: true,
      title: "Marketing for creators and makers",
      text: "For creators and makers, Marco starts simple. Clear offer, prices people can find, one link that works, then check what actually brings buyers. No ranking or sales promises.",
      keywords: ["creator marketing", "marketing for creators", "maker marketing", "handmade marketing", "sell handmade", "grow my audience"],
      facets: [],
      href: "/proof/",
      hrefLabel: "See proof page",
    },
    {
      id: "offer-start",
      topic: "contact",
      standalone: true,
      title: "How to start",
      text: "Start with the short application. Twelve questions, about four minutes. Prefer talking? Book a 30-minute call instead. Marco replies with fit and next step.",
      keywords: ["how do i start", "how to start", "where do i start", "get started", "start working", "begin"],
      facets: ["contact"],
      href: "/apply/",
      hrefLabel: "Start a brief",
    },
    {
      id: "offer-overview",
      topic: "business",
      standalone: true,
      title: "Serrano Signal",
      text: [
        "Marco helps you look legit online.",
        "Websites, marketing, numbers, customer experience, AI tools. For makers, freelancers, small shops, startups, and creators. Pick the door you need.",
        "Start small, see a working preview, then decide. No booking, revenue, or ranking promises.",
      ].join("\n\n"),
      keywords: ["serrano signal", "business", "orlando business", "small business", "services", "freelance", "studio", "offer", "website", "redesign", "hire", "what do you do", "help my business"],
      facets: [],
      href: "/promise/",
      hrefLabel: "See full prices",
    },
  ];
  const stepText: Record<string, string> = {
    discovery:
      "Discovery is $400 for the first 3 clients, then $600, in 7 to 10 days. You get a clickable fix and a plan in order. Preview in 7 days or the second half is waived.",
    design:
      "Design is $1,500 in 14 to 21 days. Page sketches, a clickable preview, and clear build notes. Discovery gives a $400 credit toward Design only if booked within 30 days.",
    launch:
      "Launch is $900 in 14 days. Your live site in accounts you own, domain connected, files handed over. Checked on phones and computers before it goes live.",
  };
  for (const sprint of sprints) {
    chunks.push({
      id: `sprint-${sprint.id}`,
      topic: `sprint-${sprint.id}`,
      title: sprint.name,
      text: stepText[sprint.id],
      keywords: [sprint.name, "price", "timeline", sprint.id],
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
      text: "Start with Demo Drive Hub, the whiteboard fix. Virtual Office, RealCost, and Locked-In are shipped tools. Concept demos are concepts, not clients. Coursework is labeled coursework. Easy Mode is a killed concept, portfolio proof only, sample data, not live. Which one sounds like your problem?",
      keywords: ["projects", "portfolio", "work", "best work", "best projects", "shipped work", "built", "shipped", "case study", "case studies"],
      facets: ["metrics"],
    },
    {
      id: "coursework-overview",
      topic: "coursework",
      title: "Digital marketing coursework",
      text: "Marco studies marketing, not just design. B.S. Digital Marketing, expected 2027. Business Certificate earned May 2025. His classwork covers ads, search, social, and website numbers. Labeled coursework, not client results.",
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
        "Marco is a Filipino kid in Orlando, Florida. He runs Serrano Signal.",
        "He lives with his girlfriend, Penny the dog, and cats Pixel and Spock.",
        "Born in the Philippines, family in California, moved in 2021. Filipino food, Hawai'i, Hunter x Hunter, hence Gon.",
      ].join("\n\n"),
      keywords: ["who is marco", "about marco", "marco serrano", "who is he", "bio", "introduce", "personal", "tell me more about marco"],
    },
    {
      id: "personal-girlfriend",
      topic: "girlfriend",
      title: "Marco's girlfriend and home life",
      text: "Marco lives in Orlando, Florida with his girlfriend, Penny the dog, and cats Pixel and Spock. Home is his favorite place. Filipino food is always on the table.",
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
      text: "Marco lives in Orlando, Florida with his girlfriend, Penny, Pixel, and Spock. He works in Orlando and remote. He moved from California to Florida in 2021.",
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
      text: "By day, Marco is a customer experience advisor at a major EV company in Orlando. He sees real customers hesitate every shift. Outside work, he runs Serrano Signal.",
      keywords: ["tesla", "advisor", "day job", "full time", "work"],
      facets: ["hobbies"],
    },
    {
      id: "personal-target-role",
      topic: "resume",
      standalone: true,
      title: "Role Marco wants",
      text: "Marco is aiming for UI/UX, product, or digital marketing after his B.S. in 2027. Serrano Signal stays his studio. His day job is separate.",
      keywords: ["what job", "job does he want", "target role", "looking for work", "hire marco full time", "career goal", "dream job"],
      facets: [],
    },
    {
      id: "personal-music",
      topic: "music",
      title: "Marco's music playlist",
      text: "Music across decades, five-track rotation up top: The Marías, Malcolm Todd, Omar Apollo, A$AP Rocky, keshi, and Travis Scott.",
      keywords: ["music", "playlist", "spotify", "song", "songs", "tracks", "marias", "keshi", "across decades"],
      facets: ["hobbies"],
    },
    {
      id: "personal-taste",
      topic: "hobbies",
      title: "Marco's design taste and hobbies",
      text: "Marco likes minimalist design and music across decades. Off the clock: Penny, Pixel, Spock, Lakers, 49ers, Paper Rex, Valorant, and anime.",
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
      text: "Hey, I'm Gon! I'm named for Hunter x Hunter, Marco's favorite anime. I answer from site facts, label concepts, and never guess.",
      keywords: ["who are you", "what are you", "about gon", "are you ai", "are you a bot", "named gon"],
      facets: ["smalltalk"],
    },
    {
      id: "personal-greeting",
      topic: "greeting",
      title: "Hello from Gon",
      text: "Hey, I'm Gon! I'll help you get to know Marco. Websites, marketing, and AI tools for people ready to grow. What sounds good?",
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

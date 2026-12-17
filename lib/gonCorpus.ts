import { conversation, desktopNotes } from "@/content/conversation";
import { founding, offer, pricingLine, sprints } from "@/content/offer";
import { projects } from "@/content/projects";
import { certifications, resume, skillGroups } from "@/content/resume";
import type { GonChunk } from "./gonBrain";

// Gon knowledge corpus, derived at import time from the same content
// sources the pages render. No second copy of any fact: edit projects.ts,
// offer.ts, resume.ts, or conversation.ts and Gon knows it on next build.
// Prices, timelines, and the contact pair come only from offer.ts.

const brief = { href: offer.emailHref, hrefLabel: "Email Marco" };
const book = { href: offer.calendlyUrl, hrefLabel: "Book a 30-min call" };

function offerChunks(): GonChunk[] {
  const chunks: GonChunk[] = [
    {
      id: "offer-pricing",
      topic: "services",
      title: "Serrano Signal pricing",
      text: `Here is the full price list. ${pricingLine} Discovery is the recommended starting point.`,
      keywords: ["price", "pricing", "cost", "rate", "how much", "sprints"],
      facets: ["price"],
      ...brief,
    },
    {
      id: "offer-founding",
      topic: "services",
      title: "Founding offer",
      text: `${founding.summary} Same sprint, same ${founding.timelineLabel} timeline, founding price while those spots last.`,
      keywords: ["founding", "first 3", "offer", "discount", "discovery"],
      facets: ["price"],
      ...brief,
    },
    {
      id: "offer-teardown",
      topic: "services",
      title: "Sample Discovery teardown",
      text: `A sample Discovery teardown for a fictional home-cleaning business lives at /teardown/ on this site, labeled as a sample the whole way through. It shows the bottleneck, the evidence to check, the fix, the deliverables in ${founding.timelineLabel}, and what to measure, with no invented client results. Discovery is ${founding.priceLabel} for the first ${founding.spots} founding clients, ${founding.regularPriceLabel} after.`,
      keywords: ["teardown", "sample", "example", "audit", "deliverable", "discovery"],
      facets: ["price"],
      href: "/teardown/",
      hrefLabel: "See the sample teardown",
    },
    {
      id: "offer-timeline",
      topic: "services",
      title: "Sprint timelines",
      text: `Discovery runs ${sprints[0].timelineLabel}. Design runs ${sprints[1].timelineLabel}. Launch runs ${sprints[2].timelineLabel}. Exact dates are confirmed after kickoff.`,
      keywords: ["timeline", "how long", "turnaround", "duration", "when"],
      facets: ["timeline"],
      ...brief,
    },
    {
      id: "offer-payment",
      topic: "services",
      title: "Payment terms",
      text: `${offer.terms.paymentSummary} Discovery also carries the ${offer.terms.upgradeCreditLabel.toLowerCase()}.`,
      keywords: ["pay", "payment", "upfront", "invoice", "deposit"],
      facets: ["payment"],
      ...brief,
    },
    {
      id: "offer-revisions",
      topic: "services",
      title: "Revisions and support",
      text: `Every sprint includes ${offer.terms.revisionLabel.toLowerCase()} and ${offer.terms.bugFixLabel.toLowerCase()}. One consolidated round keeps feedback in one place instead of scattered across threads.`,
      keywords: ["revisions", "changes", "bug fix", "support"],
      facets: ["revisions"],
      ...brief,
    },
    {
      id: "offer-availability",
      topic: "services",
      title: "Availability",
      text: offer.availability.summary,
      keywords: ["available", "availability", "calls", "async", "reply", "hours"],
      facets: ["availability"],
      ...book,
    },
    {
      id: "offer-contact",
      topic: "contact",
      title: "Contact Marco",
      text: `Email Marco at ${offer.email}, or book 30 minutes at ${offer.calendlyLabel}. ${offer.availability.asyncLabel}.`,
      keywords: ["contact", "email", "brief", "message", "reach", "book", "calendly", "call"],
      facets: ["contact"],
      ...book,
    },
    {
      id: "offer-audience",
      topic: "services",
      title: "Who Serrano Signal is for",
      text: `Serrano Signal is built for ${offer.audience}. ${offer.disciplines}, from Orlando and remote. If you are not sure where to start, Discovery is the recommended starting point at ${founding.priceLabel} for the first ${founding.spots} founding clients.`,
      keywords: ["who for", "startups", "creators", "small business", "hire", "services"],
      facets: ["price"],
      ...brief,
    },
    {
      id: "offer-overview",
      topic: "services",
      title: "Serrano Signal",
      text: `${offer.oneLiner} Three sprints, priced in the open. ${pricingLine}`,
      keywords: ["serrano signal", "services", "freelance", "studio", "offer", "website", "redesign", "mvp"],
      facets: ["price"],
      ...brief,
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
          ? ` Founding price is ${founding.priceLabel} for the first ${founding.spots} clients.`
          : "") +
        (sprint.id === "design"
          ? ` Discovery carries the ${offer.terms.upgradeCreditLabel.toLowerCase()}.`
          : ""),
      keywords: [sprint.name, "sprint", "price", "timeline"],
      facets: ["price", "timeline"],
      ...brief,
    });
  }
  return chunks;
}

function projectChunks(): GonChunk[] {
  const chunks: GonChunk[] = [];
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
      text: `${project.story.friction} ${project.story.shipped}`,
      keywords: [project.title, "built", "shipped", "how"],
      facets: ["metrics"],
    });
    chunks.push({
      ...base,
      id: `${project.slug}-changed`,
      title: `${project.title}: results`,
      text: project.story.changed,
      keywords: [project.title, "results", "metrics", "impact", "changed"],
      facets: ["metrics"],
    });
    for (const decision of project.story.decisions) {
      chunks.push({
        ...base,
        id: `${project.slug}-${decision.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: `${project.title}: ${decision.title}`,
        text: decision.body,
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
        keywords: ["coursework", "full sail", "academic", "seo", "imk444", "mar239", "affiliate", "personas"],
        facets: ["metrics"],
      });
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
      text: resume.summary,
      keywords: ["marco", "about", "background", "who", "story"],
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
      keywords: ["certifications", "cs50p", "cybersecurity", "credentials"],
    },
  ];
  for (const job of resume.experience) {
    chunks.push({
      id: `resume-${job.role.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      topic: "resume",
      title: `${job.role}, ${job.org}`,
      text: `${job.role} at ${job.org}, ${job.place}, ${job.dates}. ${job.points.join(" ")}`,
      keywords: ["experience", "career", "job", job.role, job.org],
      facets: ["metrics"],
    });
  }
  for (const edu of resume.education) {
    chunks.push({
      id: `edu-${edu.credential.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      topic: "coursework",
      title: `${edu.credential}, ${edu.org}`,
      text: `${edu.credential} at ${edu.org}${edu.dates ? `, ${edu.dates}` : ""}. ${edu.detail}`,
      keywords: ["education", "degree", "full sail", "school", edu.credential],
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
          text: block.text,
          keywords: [note.title, heading],
          facets: note.id === "services" ? ["price", "timeline", "payment"] : [],
        });
      }
    });
  }
  for (const node of Object.values(conversation)) {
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

export const gonCorpus: GonChunk[] = [
  ...offerChunks(),
  ...projectChunks(),
  ...resumeChunks(),
  ...notesChunks(),
];

"use client";

import { useEffect } from "react";
import type { Project } from "@/content/projects";
import * as offerModule from "@/content/offer";
import { initPalette } from "@/lib/theme";

// Canonical Serrano Signal inbox from content/offer.ts, with the known
// address as fallback if the field is absent.
const offerRecord = offerModule as unknown as Record<string, unknown>;
const offerMerged = {
  ...((offerRecord.offer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.foundingOffer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.default as Record<string, unknown> | undefined) ?? {}),
} as Record<string, unknown>;
const contactEmail =
  (offerMerged.email as string | undefined) ??
  (offerMerged.contactEmail as string | undefined) ??
  (offerMerged.studioEmail as string | undefined) ??
  "hello@serranosignal.com";

export function CaseStudyView({
  project,
  onBack,
  onContact,
  heading = "h2",
}: {
  project: Project;
  onBack?: () => void;
  onContact?: () => void;
  heading?: "h1" | "h2";
}) {
  const { story } = project;
  const Title = heading;
  const Subheading = heading === "h1" ? "h2" : "h3";

  useEffect(() => {
    initPalette();
  }, []);

  return (
    <article className="case-study">
      {onBack ? (
        <button type="button" onClick={onBack} className="case-back">
          ‹ Back to projects
        </button>
      ) : null}

      <header className="case-header">
        <p className="case-kicker">Case study</p>
        <Title>{project.title}</Title>
        <p className="case-lede">{story.lede}</p>
        <div className="case-meta-row">
          <div className="case-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {project.href ? (
            <a className="case-live-btn" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.hrefLabel ?? "View live project"}: ${project.title}`}>
              {project.hrefLabel ?? "View live project"} ↗
            </a>
          ) : null}
        </div>
      </header>

      {story.metrics && story.metrics.length > 0 ? (
        <div className="case-metrics">
          {story.metrics.map((item) => (
            <div key={item.label}>
              <strong className="tabular-nums">{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      ) : null}

      {project.visuals && project.visuals.length > 0 ? (
        <div className="case-visuals">
          {project.visuals.map((visual) => (
            <figure key={visual.src} className={`case-visual${visual.height > visual.width ? " is-portrait" : ""}`}>
              {/* Static export with unoptimized images: plain img keeps the
                  reserved aspect ratio and lazy loading without a loader. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={visual.src}
                alt={visual.alt}
                width={visual.width}
                height={visual.height}
                loading="lazy"
                decoding="async"
                style={{ aspectRatio: `${visual.width} / ${visual.height}` }}
              />
              <figcaption>{visual.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}

      <section>
        <Subheading>The friction</Subheading>
        <p>{story.friction}</p>
      </section>

      <section>
        <Subheading>What shipped</Subheading>
        <p>{story.shipped}</p>
      </section>

      <section className="case-wide">
        <Subheading>Key decisions</Subheading>
        <div className="case-decisions">
          {story.decisions.map((item) => (
            <div key={item.title} className="case-decision">
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Subheading>Outcome</Subheading>
        <p>{story.changed}</p>
      </section>

      <section>
        <Subheading>What is next</Subheading>
        <p>{story.next}</p>
      </section>

      <div className="case-actions">
        {onContact ? (
          <button type="button" className="lime-chip-btn" onClick={onContact}>
            Start a brief
          </button>
        ) : (
          <a
            className="lime-chip-btn inline-flex items-center justify-center"
            href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Serrano Signal brief: ${project.title}`)}`}
          >
            Start a brief
          </a>
        )}
        {project.href ? (
          <a className="case-secondary-btn" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.hrefLabel ?? "Open live app"}: ${project.title}`}>
            {project.hrefLabel ?? "Open live app"} ↗
          </a>
        ) : null}
      </div>
    </article>
  );
}

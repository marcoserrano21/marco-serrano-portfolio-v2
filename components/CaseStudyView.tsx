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
const calendlyUrl =
  (offerMerged.calendlyUrl as string | undefined) ??
  (offerMerged.calendly as string | undefined) ??
  "https://calendly.com/mhmjay15/30min";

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
          {project.href || project.readMoreHref ? (
            <div className="case-header-actions">
              {project.href ? (
                <a className="case-live-btn" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.hrefLabel ?? "View live project"}: ${project.title}`}>
                  {project.hrefLabel ?? "View live project"} ↗
                </a>
              ) : null}
              {project.readMoreHref ? (
                <a
                  className="case-secondary-btn"
                  href={project.readMoreHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.readMoreLabel ?? "Read more"}: ${project.title} (Notion)`}
                >
                  {project.readMoreLabel ?? "Read more"} ↗
                </a>
              ) : null}
            </div>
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

      {project.demos && project.demos.length > 0 ? (
        <section className="case-wide case-demos">
          <Subheading>The seven concept demos</Subheading>
          <p className="case-demos-note">
            Built speculatively from public web research (Dec 17 to 23, 2026). Simulated flows with sample data
            labeled. Not clients, no endorsement, no results claimed.
          </p>
          <div className="case-demos-list">
            {project.demos.map((demo, index) => (
              <article key={demo.name} className="case-demo-card">
                <div className="case-demo-head">
                  <div className="case-demo-title-wrap">
                    <span className="case-demo-idx tabular-nums">0{index + 1}</span>
                    <div>
                      <h3 className="case-demo-name">{demo.name}</h3>
                      <p className="case-demo-area">{demo.area}</p>
                    </div>
                  </div>
                  <span className="case-demo-badge">Concept demo · sample data</span>
                </div>

                <figure className="case-visual">
                  {/* Static export with unoptimized images: plain img keeps the
                      reserved aspect ratio and lazy loading without a loader. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={demo.visual.src}
                    alt={demo.visual.alt}
                    width={demo.visual.width}
                    height={demo.visual.height}
                    loading="lazy"
                    decoding="async"
                    style={{ aspectRatio: `${demo.visual.width} / ${demo.visual.height}` }}
                  />
                  <figcaption>{demo.visual.caption}</figcaption>
                </figure>

                <div className="case-demo-details">
                  <div className="case-decision">
                    <strong>Friction found</strong>
                    <p>{demo.friction}</p>
                  </div>
                  <div className="case-decision">
                    <strong>What the demo fixes</strong>
                    <p>{demo.fix}</p>
                  </div>
                </div>

                <div className="case-demo-footer">
                  <a
                    className="case-live-btn is-magnetic"
                    href={demo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open live concept demo: ${demo.name}`}
                    onPointerMove={(event) => {
                      if (event.pointerType !== "mouse") return;
                      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                      const rect = event.currentTarget.getBoundingClientRect();
                      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
                      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
                      event.currentTarget.style.setProperty("--mag-x", `${x.toFixed(1)}px`);
                      event.currentTarget.style.setProperty("--mag-y", `${y.toFixed(1)}px`);
                    }}
                    onPointerLeave={(event) => {
                      event.currentTarget.style.setProperty("--mag-x", "0px");
                      event.currentTarget.style.setProperty("--mag-y", "0px");
                    }}
                  >
                    Open live concept demo ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <Subheading>The friction</Subheading>
        <p>{story.friction}</p>
      </section>

      <section className={story.shippedPoints ? "case-wide" : undefined}>
        <Subheading>What shipped</Subheading>
        <p>{story.shipped}</p>
        {story.shippedPoints ? (
          <div className="case-decisions">
            {story.shippedPoints.map((item) => (
              <div key={item.title} className="case-decision">
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        ) : null}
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

      <aside className="case-cta-block" aria-label="Start a project">
        <div className="case-cta-copy">
          <p className="case-kicker">Serrano Signal · Discovery</p>
          <Subheading>Want one built for your business? Start with Founding Client Discovery, $400.</Subheading>
          <p>Founding Client Discovery: $400 (regular $600, first 3 clients), 7 to 10 days.</p>
          <p>
            Marco checks one main path, plus your marketing, then shows a clickable fix and a
            plan in order, with a recorded walkthrough. Marco runs the calls himself. No rankings
            or traffic promised.
          </p>
          <p>
            At Launch, your site lives in accounts you own, domain connected, files handed over
            (one landing page up to 8 sections, or an agreed small site; bigger builds priced
            separately). Optional Care Plan $99/month, cancel with 7 days notice, or run it
            yourself for $0.
          </p>
        </div>
        <div className="case-actions">
          <a className="lime-chip-btn inline-flex items-center justify-center" href="/apply/">
            Start a brief
          </a>
          <a className="case-secondary-btn" href="/orlando/">
            Orlando businesses
          </a>
          <a className="case-secondary-btn" href="/promise/">
            Written promise
          </a>
          <a className="case-secondary-btn" href={calendlyUrl} target="_blank" rel="noopener noreferrer">
            Book a 30-min call ↗
          </a>
          {project.href ? (
            <a
              className="case-secondary-btn"
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.hrefLabel ?? "Open live app"}: ${project.title}`}
            >
              {project.hrefLabel ?? "Open live app"} ↗
            </a>
          ) : null}
        </div>
      </aside>
    </article>
  );
}

"use client";

import { useEffect } from "react";
import { resume } from "@/content/resume";
import { initPalette } from "@/lib/theme";

export function ResumeView() {
  useEffect(() => {
    initPalette();
  }, []);

  return (
    <article className="resume-view">
      <header className="resume-header">
        <div>
          <h2>{resume.name}</h2>
          <p className="resume-contact-line">
            {resume.location}
            {" · "}
            <a href={`mailto:${resume.email}`}>{resume.email}</a>
            {" · "}
            <a href={resume.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          </p>
        </div>
        <button type="button" className="resume-print-btn print-hide" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </header>

      <p className="resume-summary">{resume.summary}</p>

      <section className="resume-skills-section">
        <h3>Skills</h3>
        <div className="resume-skills">
          {resume.skills.map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      </section>

      <section className="resume-experience">
        <h3>Experience</h3>
        {resume.experience.map((job) => (
          <div key={job.org} className="resume-block">
            <strong>
              {job.role}, {job.org}
            </strong>
            <span className="resume-meta tabular-nums">
              {job.place ? `${job.place} · ` : ""}
              {job.dates}
            </span>
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="resume-education">
        <h3>Education</h3>
        {resume.education.map((item) => {
          const meta = [item.org, item.dates]
            .filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx)
            .join(" · ");
          return (
            <div key={item.credential} className="resume-block">
              <strong>{item.credential}</strong>
              {meta ? <span className="resume-meta tabular-nums">{meta}</span> : null}
              {"detail" in item && item.detail ? (
                <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
              ) : null}
            </div>
          );
        })}
      </section>

      <div className="resume-actions print-hide flex flex-wrap gap-2">
        <a className="lime-chip-btn inline-flex items-center justify-center" href={`mailto:${resume.email}`}>
          Email me
        </a>
        <a
          className="case-secondary-btn inline-flex items-center justify-center"
          href={resume.courseworkUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View coursework folder
        </a>
      </div>
    </article>
  );
}

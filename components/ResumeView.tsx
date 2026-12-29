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
          <h1>{resume.name}</h1>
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
        <div className="resume-header-actions print-hide">
          <a
            className="lime-chip-btn resume-download-btn"
            href="/marco-serrano-resume.pdf"
            download="marco-serrano-resume.pdf"
          >
            Download PDF
          </a>
          <button type="button" className="resume-print-btn" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </header>

      <p className="resume-target">{resume.targetRoles}</p>
      <p className="resume-summary">{resume.summary}</p>

      <section className="resume-skills-section">
        <h2>Skills</h2>
        <dl className="resume-skill-groups">
          {resume.skillGroups.map((group) => (
            <div key={group.label} className="resume-skill-group">
              <dt>{group.label}</dt>
              <dd>
                <ul className="resume-skills">
                  {group.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="resume-work">
        <h2>Selected work</h2>
        {resume.selectedWork.map((item) => (
          <div key={item.title} className="resume-block">
            <div className="resume-block-head">
              <strong>{item.title}</strong>
              {item.href ? (
                <a className="resume-meta" href={item.href} target="_blank" rel="noopener noreferrer">
                  Open ↗
                </a>
              ) : null}
            </div>
            <p className="resume-block-detail">{item.detail}</p>
          </div>
        ))}
      </section>

      <section className="resume-experience">
        <h2>Experience</h2>
        {resume.experience.map((job) => (
          <div key={job.org} className="resume-block">
            <div className="resume-block-head">
              <strong>
                {job.role}
                <span className="resume-org"> · {job.org}</span>
              </strong>
              <span className="resume-meta tabular-nums">{job.dates}</span>
            </div>
            {job.place ? <span className="resume-place">{job.place}</span> : null}
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="resume-education">
        <h2>Education</h2>
        {resume.education.map((item) => {
          const meta = [item.org, item.dates]
            .filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx)
            .join(" · ");
          return (
            <div key={item.credential} className="resume-block">
              <div className="resume-block-head">
                <strong>{item.credential}</strong>
                {meta ? <span className="resume-meta tabular-nums">{meta}</span> : null}
              </div>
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

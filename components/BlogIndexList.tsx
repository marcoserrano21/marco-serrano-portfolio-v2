"use client";

import { useState } from "react";
import type { Pillar, Post } from "@/content/posts";
import { ReadMoreLink } from "./ReadMoreLink";

type FilterValue = "All" | Pillar;

export function BlogIndexList({
  posts,
  pillars,
}: {
  posts: Post[];
  pillars: { name: Pillar; promise: string }[];
}) {
  const [activePillar, setActivePillar] = useState<FilterValue>("All");

  const indexedPosts = posts.map((post, index) => ({
    post,
    issueNumber: String(index + 1).padStart(2, "0"),
  }));

  const filtered =
    activePillar === "All"
      ? indexedPosts
      : indexedPosts.filter(({ post }) => post.pillar === activePillar);

  const selectedPillarMeta =
    activePillar === "All"
      ? null
      : pillars.find((entry) => entry.name === activePillar) ?? null;

  return (
    <>
      <div className="blog-filter-bar" role="group" aria-label="Filter notes by pillar">
        <button
          type="button"
          className="blog-filter-btn"
          aria-pressed={activePillar === "All"}
          onClick={() => setActivePillar("All")}
        >
          All
        </button>
        {pillars.map((pillar) => (
          <button
            type="button"
            key={pillar.name}
            className="blog-filter-btn"
            aria-pressed={activePillar === pillar.name}
            onClick={() => setActivePillar(pillar.name)}
          >
            {pillar.name}
          </button>
        ))}
      </div>

      {selectedPillarMeta ? (
        <p className="blog-pillar-active-note">
          <strong>{selectedPillarMeta.name}:</strong> {selectedPillarMeta.promise}
        </p>
      ) : (
        <section className="blog-pillars" aria-label="What I write about">
          {pillars.map((pillar) => (
            <div className="blog-pillar" key={pillar.name}>
              <h2>{pillar.name}</h2>
              <p>{pillar.promise}</p>
            </div>
          ))}
        </section>
      )}

      <section className="blog-list" aria-label="Latest notes">
        {filtered.length === 0 ? (
          <div className="blog-empty">
            <p>No notes in this pillar yet.</p>
            <button
              type="button"
              className="blog-secondary-btn"
              onClick={() => setActivePillar("All")}
            >
              Show all notes
            </button>
          </div>
        ) : (
          filtered.map(({ post, issueNumber }) => (
            <article className="blog-row" key={post.slug}>
              <div className="blog-row-rail">
                <span className="blog-num tabular-nums">{issueNumber}</span>
                <time className="blog-date tabular-nums" dateTime={post.plannedDate}>
                  {post.plannedDate}
                </time>
              </div>
              <div className="blog-row-main">
                <p className="blog-meta">
                  <span>{post.segment}</span>
                  <span>{post.pillar}</span>
                  <span className="tabular-nums">{post.readMinutes} min read</span>
                  {post.status === "draft" ? (
                    <span className="blog-draft">Draft preview</span>
                  ) : null}
                </p>
                <h2>{post.title}</h2>
                <p className="blog-hook">{post.hook}</p>
                <p className="blog-row-dek">{post.dek}</p>
                <ReadMoreLink
                  slug={post.slug}
                  pillar={post.pillar}
                  source="blog_index"
                />
              </div>
            </article>
          ))
        )}
      </section>
    </>
  );
}

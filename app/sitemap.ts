import type { MetadataRoute } from "next";
import { publishedPosts } from "@/content/posts";
import { projects } from "@/content/projects";
import { archiveProjectSlugs, selectedProjectSlugs, siteLastModified, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // Selected routes first, then archive routes, then any other project slug
  // present in content. Virtual Office is listed even before its content
  // entry lands, so the combined preview ships the full route set. The
  // content-integrity test fails until every listed slug exists in
  // content/projects.ts, which keeps this honest.
  const orderedSlugs = [
    ...selectedProjectSlugs,
    ...archiveProjectSlugs,
    ...projects.map((project) => project.slug),
  ];
  const uniqueSlugs = [...new Set(orderedSlugs)];
  const selected = new Set<string>(selectedProjectSlugs);

  return [
    {
      url: `${siteUrl}/`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...uniqueSlugs.map((slug) => ({
      url: `${siteUrl}/work/${slug}/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly" as const,
      priority: selected.has(slug) ? 0.8 : 0.5,
    })),
    {
      url: `${siteUrl}/orlando/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/promise/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/blog/`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...publishedPosts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}/`,
      lastModified: post.plannedDate,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteUrl}/proof/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/scorecard/`,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/teardown/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/case-study/demo-drive-hub/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/case-study/demo-drive-hub/checklist/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/apply/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/privacy/`,
      lastModified: siteLastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms/`,
      lastModified: siteLastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/resume/`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}

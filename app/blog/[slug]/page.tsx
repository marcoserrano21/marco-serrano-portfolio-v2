import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogChrome } from "@/components/BlogChrome";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { isPendingMarcoLine, posts } from "@/content/posts";
import { ogImage, siteName, siteUrl } from "@/lib/site";
import "../blog.css";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return {};
  const url = `${siteUrl}/blog/${post.slug}/`;
  return {
    title: post.title,
    description: post.dek,
    alternates: { canonical: url },
    robots: post.status === "draft" ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${post.title} | Marco Serrano`,
      description: post.dek,
      url,
      siteName,
      type: "article",
      images: [{ url: ogImage.url, alt: ogImage.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | Marco Serrano`,
      description: post.dek,
      images: [{ url: ogImage.url, alt: ogImage.alt }],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();
  const url = `${siteUrl}/blog/${post.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.dek,
    url,
    author: { "@type": "Person", name: "Marco Serrano", url: `${siteUrl}/` },
    isPartOf: { "@id": `${siteUrl}/blog/#blog` },
    inLanguage: "en-US",
  };

  return (
    <div className="blog-shell">
      <BlogChrome />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main-content" className="blog-inner blog-article">
        <p className="blog-article-nav">
          <Link className="blog-back" href="/blog/">
            ← Signal Notes
          </Link>
        </p>

        {post.status === "draft" ? (
          <div className="blog-draft-banner" role="note">
            <strong>Draft preview · Not published.</strong> This route is open for
            Marco review and excluded from RSS and the sitemap.
          </div>
        ) : null}

        <article>
          <header className="blog-article-head">
            <p className="blog-meta">
              <span>{post.segment}</span>
              <span>{post.pillar}</span>
              <span className="tabular-nums">{post.readMinutes} min read</span>
              <time className="tabular-nums" dateTime={post.plannedDate}>
                {post.plannedDate}
              </time>
              {post.status === "draft" ? (
                <span className="blog-draft">Draft preview</span>
              ) : null}
            </p>
            <h1 className="blog-title">{post.title}</h1>
            <p className="blog-hook blog-hook-lead">{post.hook}</p>
            <p className="blog-dek">{post.dek}</p>
          </header>

          <div className="blog-article-body">
            {post.body.map((paragraph, idx) =>
              isPendingMarcoLine(paragraph) ? (
                <aside
                  key={`pending-${idx}`}
                  className="blog-pending-line"
                  aria-label="Draft only placeholder"
                >
                  <span className="blog-pending-label">
                    Draft only · Pending Marco
                  </span>
                  <p>{paragraph}</p>
                </aside>
              ) : (
                <p key={`p-${idx}`}>{paragraph}</p>
              ),
            )}
          </div>
        </article>

        <NewsletterSignup />

        <footer className="blog-colophon">
          <nav className="blog-footer-links" aria-label="Post navigation">
            <Link href="/blog/">← All Signal Notes</Link>
            <a href="/blog/rss.xml">RSS feed</a>
            <Link href="/">Back to portfolio</Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}

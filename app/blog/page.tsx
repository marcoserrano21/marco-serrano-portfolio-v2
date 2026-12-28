import type { Metadata } from "next";
import Link from "next/link";
import { BlogChrome } from "@/components/BlogChrome";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { ReadMoreLink } from "@/components/ReadMoreLink";
import { pillars, posts } from "@/content/posts";
import { ogImage, siteName, siteUrl } from "@/lib/site";
import "./blog.css";

const url = `${siteUrl}/blog/`;
const description =
  "Signal Notes: Marco Serrano on building Serrano Signal in Orlando, design lessons, marketing notes, and life along the way. Two to three notes a week, honest numbers only.";

export const metadata: Metadata = {
  title: "Signal Notes",
  description,
  alternates: {
    canonical: url,
    types: { "application/rss+xml": `${siteUrl}/blog/rss.xml` },
  },
  openGraph: { title: "Signal Notes | Marco Serrano", description, url, siteName, type: "website", images: [{ url: ogImage.url, alt: ogImage.alt }] },
  twitter: { card: "summary_large_image", title: "Signal Notes | Marco Serrano", description, images: [{ url: ogImage.url, alt: ogImage.alt }] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  "@id": `${url}#blog`,
  url,
  name: "Signal Notes",
  description,
  author: { "@type": "Person", name: "Marco Serrano", url: `${siteUrl}/` },
  inLanguage: "en-US",
};

export default function BlogPage() {
  return (
    <main className="blog-shell">
      <BlogChrome />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="blog-inner">
        <p className="blog-kicker">Signal Notes · Orlando, Florida</p>
        <h1 className="blog-title">Building it in public, honestly.</h1>
        <p className="blog-dek">
          My journey building Serrano Signal, what I am learning about design and marketing,
          and the random thoughts in between. New notes Tuesday, Thursday, and Saturday. Real numbers,
          labeled samples, no highlight reel.
        </p>
        <section className="blog-pillars" aria-label="What I write about">
          {pillars.map((pillar) => (
            <div className="blog-pillar" key={pillar.name}>
              <h2>{pillar.name}</h2>
              <p>{pillar.promise}</p>
            </div>
          ))}
        </section>
        <section className="blog-list" aria-label="Latest notes">
          {posts.map((post, index) => (
            <article className="blog-card" key={post.slug}>
              <span className="blog-num">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <span className="blog-meta">
                  <span>{post.segment}</span>
                  <span>{post.pillar}</span>
                  <span>{post.readMinutes} min read</span>
                  {post.status === "draft" ? <span className="blog-draft">Draft preview</span> : null}
                </span>
                <h2>{post.title}</h2>
                <p className="blog-hook">{post.hook}</p>
                <p>{post.dek}</p>
                <ReadMoreLink slug={post.slug} pillar={post.pillar} source="blog_index" />
              </span>
            </article>
          ))}
        </section>
        <NewsletterSignup />
        <p className="blog-dek">
          Prefer a feed reader? <a className="blog-back" href="/blog/rss.xml">Subscribe by RSS</a>.
          Every note is drafted, reviewed 24 hours before it goes out, and approved by Marco
          before anything publishes or sends.
        </p>
      </div>
    </main>
  );
}

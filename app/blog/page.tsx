import type { Metadata } from "next";
import Link from "next/link";
import { BlogChrome } from "@/components/BlogChrome";
import { BlogIndexList } from "@/components/BlogIndexList";
import { NewsletterSignup } from "@/components/NewsletterSignup";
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
  openGraph: {
    title: "Signal Notes | Marco Serrano",
    description,
    url,
    siteName,
    type: "website",
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Signal Notes | Marco Serrano",
    description,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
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
    <div className="blog-shell">
      <BlogChrome />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main-content" className="blog-inner">
        <header className="blog-hero">
          <p className="blog-kicker">Signal Notes · Orlando, Florida</p>
          <h1 className="blog-title">Building it in public, honestly.</h1>
          <p className="blog-dek">
            Real notes on building Serrano Signal, design decisions, and marketing
            experiments. Tuesday, Thursday, and Saturday. No highlight reel.
          </p>
        </header>

        <BlogIndexList posts={posts} pillars={pillars} />

        <NewsletterSignup />

        <footer className="blog-colophon">
          <p>
            Every note is reviewed 24 hours ahead and approved by Marco before
            anything publishes or sends.
          </p>
          <nav className="blog-footer-links" aria-label="Signal Notes links">
            <a href="/blog/rss.xml">RSS feed</a>
            <Link href="/">Back to portfolio</Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}

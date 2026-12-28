import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogChrome } from "@/components/BlogChrome";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { posts } from "@/content/posts";
import { ogImage, siteName, siteUrl } from "@/lib/site";
import "../blog.css";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return {};
  const url = `${siteUrl}/blog/${post.slug}/`;
  return {
    title: post.title,
    description: post.dek,
    alternates: { canonical: url },
    openGraph: { title: `${post.title} | Marco Serrano`, description: post.dek, url, siteName, type: "article", images: [{ url: ogImage.url, alt: ogImage.alt }] },
    twitter: { card: "summary_large_image", title: `${post.title} | Marco Serrano`, description: post.dek, images: [{ url: ogImage.url, alt: ogImage.alt }] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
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
    <main className="blog-shell">
      <BlogChrome />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="blog-inner blog-article">
        <p><Link className="blog-back" href="/blog/">Signal Notes</Link></p>
        <p className="blog-meta">
          <span>{post.segment}</span>
          <span>{post.pillar}</span>
          <span>{post.readMinutes} min read</span>
          {post.status === "draft" ? <span className="blog-draft">Draft preview, not published</span> : null}
        </p>
        <h1 className="blog-title">{post.title}</h1>
        <p className="blog-hook blog-hook-lead">{post.hook}</p>
        <p className="blog-dek">{post.dek}</p>
        <div style={{ marginTop: 36 }}>
          {post.body.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
        <NewsletterSignup />
      </article>
    </main>
  );
}

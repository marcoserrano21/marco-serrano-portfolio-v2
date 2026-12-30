import { publishedPosts } from "@/content/posts";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// RSS carries published posts only. Drafts never leak into the feed.
export function GET() {
  const items = publishedPosts
    .map(
      (post) =>
        `<item><title>${escapeXml(post.title)}</title><link>${siteUrl}/blog/${post.slug}/</link><guid>${siteUrl}/blog/${post.slug}/</guid><description>${escapeXml(post.dek)}</description><pubDate>${new Date(post.plannedDate).toUTCString()}</pubDate></item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Signal Notes | Marco Serrano</title><link>${siteUrl}/blog/</link><description>Building Serrano Signal in public, honestly.</description><language>en-us</language>${items}</channel></rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

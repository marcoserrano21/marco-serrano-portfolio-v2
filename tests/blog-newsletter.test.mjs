import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

const posts = read("content/posts.ts");
const blogIndex = read("app/blog/page.tsx");
const blogPost = read("app/blog/[slug]/page.tsx");
const rss = read("app/blog/rss.xml/route.ts");
const css = read("app/blog/blog.css");
const chrome = read("components/BlogChrome.tsx");
const indexList = read("components/BlogIndexList.tsx");
const signup = read("components/NewsletterSignup.tsx");
const readMore = read("components/ReadMoreLink.tsx");
const docs = read("docs/NEWSLETTER-SYSTEM.md");
const sitemap = read("app/sitemap.ts");
const layout = read("app/layout.tsx");
const headers = read("public/_headers");
const desktop = read("components/DesktopExperience.tsx");
const chat = read("components/Chat.tsx");
const offerShell = read("components/OfferPageShell.tsx");
const envExample = read(".env.example");

test("four drafts include Note 1 with Marco pending placeholder and legal scrub", () => {
  assert.equal((posts.match(/^    status: "draft",$/gm) || []).length, 4);
  assert.equal((posts.match(/hook: "/g) || []).length, 4);
  assert.equal((posts.match(/segment: "/g) || []).length, 4);
  assert.match(posts, /slug: "strong-studio-weak-business"/);
  assert.match(posts, /title: "Strong studio, weak business"/);
  assert.match(posts, /plannedDate: "2027-01-05"/);
  assert.match(posts, /segment: "The Leak"/);
  assert.match(posts, /pillar: "Building in public"/);
  assert.ok(
    posts.includes("[Marco line pending: his honest first reaction goes here]"),
    "Note 1 must keep Marco's bracketed placeholder verbatim",
  );
  assert.match(posts, /zero clients claimed/);
  assert.match(posts, /Yo, welcome in/);

  const scoped = posts + blogIndex + blogPost + indexList + signup + readMore + chrome + docs;
  assert.doesNotMatch(scoped, /Full Sail/i);
  assert.doesNotMatch(scoped, /Tesla/i);
  assert.doesNotMatch(scoped, /FedEx|Intertek|KPMG|Innovations Design Group/i);
  assert.ok(!scoped.includes("\u2014"), "no em dashes in Signal Notes files");
  assert.doesNotMatch(
    posts + blogIndex + blogPost + indexList + signup + readMore + chrome,
    /\bIggy\b/,
    "no operator name in client-facing source or comments",
  );
});

test("draft preview labels and Marco pending callout are explicit", () => {
  assert.match(indexList, /Draft preview/);
  assert.match(blogPost, /Draft preview/);
  assert.match(blogPost, /Draft only · Pending Marco/);
  assert.match(blogPost, /isPendingMarcoLine/);
  assert.match(blogPost, /robots:\s*post\.status === "draft" \? \{ index: false, follow: false \} : undefined/);
});

test("RSS and sitemap exclude draft posts", () => {
  assert.match(rss, /publishedPosts/);
  assert.match(rss, /dynamic = "force-static"/);
  assert.match(posts, /export const publishedPosts = posts\.filter\(\(post\) => post\.status === "published"\);/);
  assert.match(sitemap, /publishedPosts/);
  assert.match(sitemap, /\/blog\//);
  assert.doesNotMatch(sitemap, /strong-studio-weak-business/);
  assert.doesNotMatch(sitemap, /whiteboard-that-started-it/);
  assert.doesNotMatch(sitemap, /build-the-fix-first/);
  assert.doesNotMatch(sitemap, /gon-learned-manners/);
});

test("zero Netlify references in blog, signup, docs, and no serrano-newsletter in layout", () => {
  const blogSurface = [
    ["app/blog/page.tsx", blogIndex],
    ["app/blog/[slug]/page.tsx", blogPost],
    ["app/blog/rss.xml/route.ts", rss],
    ["app/blog/blog.css", css],
    ["components/BlogChrome.tsx", chrome],
    ["components/BlogIndexList.tsx", indexList],
    ["components/NewsletterSignup.tsx", signup],
    ["components/ReadMoreLink.tsx", readMore],
    ["content/posts.ts", posts],
    ["docs/NEWSLETTER-SYSTEM.md", docs],
  ];
  for (const [name, content] of blogSurface) {
    assert.doesNotMatch(content, /netlify/i, `${name} must not reference Netlify`);
  }
  assert.doesNotMatch(layout, /serrano-newsletter/, "layout must not keep hidden newsletter form");
});

test("signup is config-driven for Kit with honest unset state and validation rules", () => {
  assert.match(signup, /NEXT_PUBLIC_KIT_FORM_ID/);
  assert.match(signup, /https:\/\/app\.kit\.com\/forms\//);
  assert.match(signup, /email_address/);
  assert.match(signup, /The email list opens soon\. RSS works today\./);
  assert.match(signup, /\/blog\/rss\.xml/);
  assert.match(signup, /maxLength=\{254\}/);
  assert.match(signup, /name="company_website"/);
  assert.match(signup, /aria-describedby/);
  assert.match(signup, /name="consent"/);
  assert.match(signup, /value="yes"/);
  assert.match(signup, /Purpose:/);
  assert.match(signup, /unsubscribe anytime/);

  // newsletter_signup fires only after response.ok
  const okIdx = signup.indexOf("if (!response.ok) throw");
  const trackIdx = signup.indexOf('track("newsletter_signup"');
  assert.ok(okIdx > 0 && trackIdx > okIdx, "newsletter_signup must fire only after response.ok");

  assert.match(headers, /https:\/\/app\.kit\.com/);
  assert.match(envExample, /NEXT_PUBLIC_KIT_FORM_ID=/);
});

test("Deep Forest restyle, dark mode, no mobile scrollbars, swipe indicator, reduced motion", () => {
  for (const token of ["#F7F6F3", "#10231B", "#D8F3A5", "var(--bg", "var(--text"]) {
    assert.ok(css.includes(token), `blog.css missing Deep Forest token ${token}`);
  }
  assert.match(css, /html\[data-theme="dark"\] \.blog-shell/);
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(css, /#050807|#b6f09c|#0b100c/i, "old lime-on-black palette removed");
  assert.match(css, /box-shadow:\s*inset 0 0 0 2px currentColor/);
  assert.match(css, /scrollbar-width:\s*none/);
  assert.match(css, /::-webkit-scrollbar/);
  assert.match(chrome, /Swipe down to read/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test("Signal Notes is reachable from home on desktop and mobile plus offer footer", () => {
  assert.match(desktop, /href="\/blog\/" className="menu-blog-link"/);
  assert.match(desktop, /id: "page-blog"/);
  assert.match(desktop, /window\.location\.href = "\/blog\/"/);
  assert.match(desktop, /href="\/blog\/" className="notes-blog-link"/);
  assert.match(chat, /href="\/blog\/"\s+className="everything-row"/);
  assert.match(offerShell, /<Link href="\/blog\/">Signal Notes<\/Link>/);
});

test("tracked read_more_click and docs gates intact", () => {
  assert.match(readMore, /read_more_click/);
  assert.match(readMore, /post_slug/);
  assert.match(readMore, /pillar/);
  assert.match(readMore, /source/);
  assert.match(docs, /Tue\/Thu\/Sat/);
  assert.match(docs, /Kit/);
  assert.match(docs, /NEXT_PUBLIC_KIT_FORM_ID/);
  assert.match(docs, /X thread\/article/);
  assert.match(docs, /Co-create with Marco first/);
  assert.match(docs, /Kurzgesagt/);
  assert.match(docs, /Fireship/);
  assert.match(docs, /The Leak/);
  assert.match(docs, /One Thing I Stole/);
  assert.match(posts, /Co-creation gate/);
});

test("mobile index wraps filters, no repetitive pillar block, hero media present", () => {
  assert.doesNotMatch(css, /\.blog-pillars/);
  assert.doesNotMatch(css, /overflow-x:\s*auto/);
  assert.doesNotMatch(indexList, /blog-pillars/);
  assert.match(css, /@media \(max-width: 760px\) \{[\s\S]*?\.blog-filter-bar \{\s*flex-wrap: wrap;/);
  assert.match(blogIndex, /signal-notes-hero\.webp/);
  assert.match(css, /\.blog-hero-media img/);
  assert.match(css, /bottom: calc\(12px \+ env\(safe-area-inset-bottom\)/);
});

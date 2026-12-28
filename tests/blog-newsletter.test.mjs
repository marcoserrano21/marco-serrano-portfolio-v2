import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const posts = readFileSync(new URL("../content/posts.ts", import.meta.url), "utf8");
const signup = readFileSync(new URL("../components/NewsletterSignup.tsx", import.meta.url), "utf8");
const rss = readFileSync(new URL("../app/blog/rss.xml/route.ts", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/blog/blog.css", import.meta.url), "utf8");
const chrome = readFileSync(new URL("../components/BlogChrome.tsx", import.meta.url), "utf8");
const readMore = readFileSync(new URL("../components/ReadMoreLink.tsx", import.meta.url), "utf8");
const docs = readFileSync(new URL("../docs/NEWSLETTER-SYSTEM.md", import.meta.url), "utf8");

test("blog drafts are honest and unpublished", () => {
  assert.match(posts, /zero clients claimed/);
  assert.equal((posts.match(/^    status: "draft",$/gm) || []).length, 3);
  assert.doesNotMatch(posts, /Full Sail/);
});

test("newsletter capture requires consent", () => {
  assert.match(signup, /name="consent" value="yes" required/);
  assert.match(signup, /newsletter_signup/);
  assert.match(signup, /unsubscribe anytime/);
});

test("rss carries published posts only", () => {
  assert.match(rss, /publishedPosts/);
});

test("no mobile scrollbars, swipe indicator instead", () => {
  assert.match(css, /scrollbar-width:none/);
  assert.match(css, /::-webkit-scrollbar\{display:none/);
  assert.match(chrome, /Swipe down to read/);
  assert.match(css, /prefers-reduced-motion/);
});

test("hook plus tracked read more, Tue Thu Sat, Kit plan", () => {
  assert.equal((posts.match(/hook: "/g) || []).length, 3);
  assert.match(readMore, /read_more_click/);
  assert.match(readMore, /post_slug/);
  assert.match(docs, /Tue\/Thu\/Sat/);
  assert.match(docs, /Kit/);
  assert.match(docs, /X thread\/article/);
});

test("co-creation and storytelling gates baked in", () => {
  assert.match(docs, /Co-create with Marco first/);
  assert.match(docs, /Kurzgesagt/);
  assert.match(docs, /Fireship/);
  assert.match(posts, /Co-creation gate/);
});

test("legal scrub, segments, opener locked", () => {
  assert.doesNotMatch(posts + docs, /Tesla/);
  assert.match(docs, /The Leak/);
  assert.match(docs, /One Thing I Stole/);
  assert.match(posts, /Yo, welcome in/);
  assert.equal((posts.match(/segment: "/g) || []).length, 3);
});

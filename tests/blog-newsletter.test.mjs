import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const posts = readFileSync(new URL("../content/posts.ts", import.meta.url), "utf8");
const signup = readFileSync(new URL("../components/NewsletterSignup.tsx", import.meta.url), "utf8");
const rss = readFileSync(new URL("../app/blog/rss.xml/route.ts", import.meta.url), "utf8");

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

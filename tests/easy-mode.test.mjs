// Easy Mode case study gate: live demo link, real screenshots, sample data
// labeled, zero clients/revenue claimed, Gon knows it without employer names.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("easy-mode project exists with live link, screenshots, honest labels", () => {
  const projects = read("content/projects.ts");
  assert.match(projects, /\|\s*"easy-mode"/);
  const start = projects.indexOf('slug: "easy-mode"');
  const end = projects.indexOf('slug: "spec-demos"', start);
  assert.ok(start > 0 && end > start);
  const block = projects.slice(start, end);
  assert.ok(block.includes("https://serrano-easy-mode-club.pages.dev/"));
  for (const src of ["/work/easy-mode-hero.webp", "/work/easy-mode-customer.webp", "/work/easy-mode-business.webp", "/work/easy-mode-mobile.webp"]) {
    assert.ok(block.includes(src), `missing visual ${src}`);
    assert.ok(existsSync(join(root, "public", src)) || existsSync(join(root, "assets-src", `${src}.b64`)), `visual file missing ${src}`);
  }
  assert.match(block, /sample data/i);
  assert.match(block, /0 clients claimed|Clients or revenue claimed \(concept\)/i);
  assert.match(block, /Neighbor to Regular to Local Legend/);
  assert.match(block, /\$0 until/);
  assert.ok(!/Tesla|FedEx|Intertek|KPMG/.test(block), "no employer names in Easy Mode entry");
});

test("easy-mode is in selected lists, sitemap source, and Gon conversation", () => {
  assert.ok(read("lib/site.ts").includes('"easy-mode"'));
  assert.ok(read("lib/site.ts").includes('"easy-mode": "Easy Mode"'));
  assert.ok(read("content/conversation.ts").includes('"easy-mode": projectNode('));
  assert.ok(read("lib/gonCorpus.ts").includes("Easy Mode"));
});

// Gon pricing clarity (Marco Dec 30, 2026): scripted and typed cost
// answers name every canonical price plainly. No dangling "Then it is".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("scripted Gon cost answer is clear and canonical", () => {
  const convo = read("content/conversation.ts");
  assert.ok(!convo.includes("Then it is $600"), "ambiguous Then it is $600 removed");
  for (const s of [
    "Founding Client Discovery is $400 for the first 3 clients. Regular price is $600.",
    "Design $1,500. Launch $900. Optional Care $99/month, or $75 per small change.",
  ]) assert.ok(convo.includes(s), s);
});

test("typed Gon pricing chunk matches scripted prices", () => {
  const corpus = read("lib/gonCorpus.ts");
  assert.match(corpus, /Founding Client Discovery is \$\{founding\.priceLabel\} for the first \$\{founding\.spots\} clients\. Regular price is \$\{founding\.regularPriceLabel\}/);
  assert.ok(corpus.includes("Optional Care $99/month, or $75 per small change."));
});

test("pricing surfaces stay canonical, no stale prices", () => {
  const surfaces = [
    "content/offer.ts", "lib/site.ts", "app/promise/page.tsx",
    "app/terms/page.tsx", "app/apply/ApplyFlow.tsx",
  ].map(read).join("\n");
  for (const stale of ["$750 Discovery", "Discovery $750", "$2,500", "Design $2,500", "Launch $1,500"]) {
    assert.ok(!surfaces.includes(stale), `stale price ${stale}`);
  }
  assert.ok(read("app/promise/page.tsx").includes('smallChangeRate = "$75"'));
});

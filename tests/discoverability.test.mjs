import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
test("apply/orlando/promise are discoverable", () => {
  const desk = read("components/DesktopExperience.tsx");
  assert.match(desk, /className="bento-primary-btn is-magnetic"\s+href="\/apply\/"/);
  // Orlando/Promise live once on the Serrano Signal card, not duplicated under hero actions.
  assert.equal(desk.match(/href="\/orlando\/">Orlando businesses/g)?.length, 1);
  assert.equal(desk.match(/href="\/promise\/">Written promise/g)?.length, 1);
  assert.doesNotMatch(desk, /aria-label="Work with Marco"/);
  assert.match(desk, /discover-links-card" aria-label="Serrano Signal pages"/);
  assert.match(desk, /Starting a project\? <a href="\/apply\/">Apply instead/);
  const cs = read("components/CaseStudyView.tsx");
  assert.match(cs, /href="\/apply\/">\s*Start a brief/);
  assert.match(cs, /href="\/orlando\/"/); assert.match(cs, /href="\/promise\/"/);
  assert.doesNotMatch(cs, /mailto:.*Serrano Signal brief/);
  const conv = read("content/conversation.ts") + read("content/gonKnowledge.ts") + read("components/Chat.tsx");
  assert.match(conv, /Work with Marco", href: "\/apply\/"/);
  assert.match(conv, /Orlando businesses", href: "\/orlando\/"/);
  assert.match(conv, /written promise", href: "\/promise\/"/);
  assert.doesNotMatch(read("components/OfferPageShell.tsx"), /href="\/apply\/">Apply/);
  assert.match(read("components/OfferPageShell.tsx"), /href="\/proof\//);
  assert.match(read("components/OfferPageShell.tsx"), /href="\/scorecard\//);
  assert.match(read("app/globals.css"), /\.discover-links a \{[^}]*min-height:44px/);
});

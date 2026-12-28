import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// Marco Dec 24, 2026: More Shipped Work reads Virtual Office, Concept
// Demos, RealCost, Digital Marketing Coursework, then the remaining
// selected work. Demo Drive Hub stays the unnumbered flagship tile.
const expectedOrder = [
  "virtual-office",
  "spec-demos",
  "realcost",
  "coursework",
  "demo-drive-hub",
  "locked-in",
  "easy-mode",
  "the-shape-of-ai-anxiety",
];

function slugList(source, exportName) {
  const match = source.match(
    new RegExp(`export const ${exportName}[^=]*= \\[([\\s\\S]*?)\\]`),
  );
  assert.ok(match, `${exportName} list must exist`);
  return [...match[1].matchAll(/"([^"]+)"/g)].map((entry) => entry[1]);
}

test("selected work order is the single source and lib/site mirrors it", () => {
  assert.deepEqual(slugList(read("content/projects.ts"), "selectedProjectSlugs"), expectedOrder);
  assert.deepEqual(slugList(read("lib/site.ts"), "selectedProjectSlugs"), expectedOrder);
});

test("More Shipped Work tile renders the top four, numbered 01 to 04", () => {
  const stage = read("components/DesktopExperience.tsx");
  assert.match(stage, /const moreShippedSlugs = selectedProjectSlugs\.slice\(0, 4\);/);
  assert.doesNotMatch(stage, /moreShippedSlugs = \["spec-demos"/);
  assert.match(stage, /String\(idx \+ 1\)\.padStart\(2, "0"\)/);
  assert.doesNotMatch(stage, /0\{idx \+ 2\}/);
  // Flagship stays Demo Drive Hub, unnumbered.
  assert.match(stage, /const flagshipProject = getProject\("demo-drive-hub"\)!;/);
  // All work window follows the same order, Gon archive last.
  assert.match(stage, /\[\.\.\.selectedProjectSlugs, "gon" as const\]/);
});

test("Gon speaks the same order everywhere", () => {
  // Marco Dec 28 ranked fix: the work answer text is a short paragraph,
  // not an 8-project wall. Order lives in the directory choices (next
  // test); the text names its projects once and keeps honesty labels.
  const conversation = read("content/conversation.ts");
  const workBlock = conversation.slice(conversation.indexOf("  work: {"), conversation.indexOf("  services: {"));
  const labels = [...workBlock.matchAll(/label: "([^"]+)", next:/g)].map((entry) => entry[1]).slice(0, 8);
  assert.deepEqual(labels, [
    "Virtual Office",
    "Concept demos (7 local businesses)",
    "RealCost",
    "Digital marketing coursework",
    "Demo Drive Hub",
    "Locked-In",
    "Easy Mode (killed concept)",
    "The Shape of AI Anxiety",
  ]);
  for (const path of ["content/conversation.ts", "lib/gonCorpus.ts"]) {
    const source = read(path);
    assert.match(source, /Easy Mode \(killed concept, kept as portfolio proof only/, `${path} keeps killed label`);
    assert.match(source, /concepts, not clients/i, `${path} keeps concept label`);
  }
});

test("Gon shipped-work chips follow the same order", () => {
  const conversation = read("content/conversation.ts");
  const work = conversation.slice(conversation.indexOf("  work: {"));
  const nexts = [...work.matchAll(/next: "([^"]+)"/g)].slice(0, 8).map((entry) => entry[1]);
  assert.deepEqual(nexts, expectedOrder);
});

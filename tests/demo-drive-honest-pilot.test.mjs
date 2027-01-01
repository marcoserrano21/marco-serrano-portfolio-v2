// Marco, Jan 1 2027: Demo Drive Hub ran less than a month and is no longer
// used. Outcome numbers stay out of every public surface until verified
// from pilot records. This pin keeps homepage, case study, Gon, project,
// checklist, and resume copy from drifting back to the old claims.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const surfaces = {
  homepage: "components/DesktopExperience.tsx",
  caseStudy: "app/case-study/demo-drive-hub/page.tsx",
  checklist: "app/case-study/demo-drive-hub/checklist/page.tsx",
  projects: "content/projects.ts",
  conversation: "content/conversation.ts",
  gonCorpus: "lib/gonCorpus.ts",
  resume: "content/resume.ts",
};
const banned = [
  /\b147\b/,
  /15 advisors/i,
  /57[ -]?(min|minute)/i,
  /zero reported double-bookings/i,
  /0 reported double-bookings/i,
  /presented to two more/i,
  /onboarded in 2 weeks/i,
  /1\.5 months/i,
  /50% cut in demo-drive/i,
  /27-Minute Leak/i,
  /Flagship proof/i,
];

test("Demo Drive Hub is labeled a short, ended pilot everywhere", () => {
  for (const [name, path] of Object.entries(surfaces)) {
    const source = read(path);
    for (const pattern of banned) {
      assert.doesNotMatch(source, pattern, `${name} must not carry ${pattern}`);
    }
  }
  assert.match(read(surfaces.homepage), /Short pilot · ended/);
  assert.match(read(surfaces.caseStudy), /less than a month/);
  assert.match(read(surfaces.caseStudy), /no longer in use/);
  assert.match(read(surfaces.projects), /outcome numbers pending verification/);
  assert.match(read(surfaces.conversation), /No outcome numbers until verified/);
  assert.match(read(surfaces.resume), /no longer in use/);
});

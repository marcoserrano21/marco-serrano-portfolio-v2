// Static checks on lib/gonMatcher.ts. The matcher is TypeScript with path
// aliases, so it cannot be imported by plain node:test without a loader.
// These assertions pin the rule table shape that Gon answers depend on.
// When a TS test runner lands, replace this with prompt table tests that
// call the matcher directly.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
const matcher = readFileSync(join(root, "lib/gonMatcher.ts"), "utf8");

test("pricing prompts route to the services answer", () => {
  assert.match(matcher, /id:\s*"pricing"/);
  for (const word of ["price", "pricing", "how much"]) {
    assert.ok(matcher.includes(word), `pricing rule missing trigger ${word}`);
  }
});

test("services prompts route to the services answer without legacy path names", () => {
  assert.match(matcher, /id:\s*"services"/);
  assert.match(matcher, /servicesAnswer\(\)/);
  for (const legacy of ["path a", "path b", "path c", "freelance paths"]) {
    assert.ok(!matcher.toLowerCase().includes(legacy), `legacy term still in matcher: ${legacy}`);
  }
});

test("contact, timeline, and process rules exist", () => {
  for (const id of ["contact", "timeline", "process"]) {
    assert.match(matcher, new RegExp(`id:\\s*"${id}"`), `missing ${id} rule`);
  }
});

test("no stale offer terms in matcher copy", () => {
  const lower = matcher.toLowerCase();
  for (const stale of ["two revision rounds", "30 days", "three orlando locations", "three locations"]) {
    assert.ok(!lower.includes(stale), `stale term in matcher: ${stale}`);
  }
});

test("music rule is present with the restored music player", () => {
  assert.match(matcher, /id:\s*"music"/);
  for (const word of ["music", "spotify", "playlist", "song"]) {
    assert.ok(matcher.toLowerCase().includes(word), `music rule missing trigger ${word}`);
  }
  assert.ok(matcher.includes("five-track rotation"), "music answer must describe the rotation");
  assert.ok(
    matcher.indexOf('id: "music"') < matcher.indexOf('id: "projects"'),
    "music rule must sit before the projects rule",
  );
});

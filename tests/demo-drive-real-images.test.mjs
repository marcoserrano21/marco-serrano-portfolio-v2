import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

test("Demo Drive Hub uses real live screenshots, not illustrative diagrams", () => {
  const projects = read("content/projects.ts");
  const ddh = projects.slice(projects.indexOf('slug: "demo-drive-hub"'), projects.indexOf('slug: "virtual-office"'));
  assert.match(ddh, /demo-drive-hub-real-fleet\.webp/);
  assert.match(ddh, /demo-drive-hub-real-checkout\.webp/);
  assert.doesNotMatch(ddh, /Illustrative diagram/);
  assert.match(ddh, /Real screenshot of the live Demo Drive Hub/);
  const page = read("app/case-study/demo-drive-hub/page.tsx");
  for (const src of ["demo-drive-hub-real-fleet.webp", "demo-drive-hub-real-mobile.webp", "demo-drive-hub-real-checkout.webp"]) {
    assert.match(page, new RegExp(src.replace(".", "\\.")));
    const file = join(root, "public/work", src);
    assert.ok(existsSync(file) || existsSync(`${file}.b64`), `${src} missing`);
  }
  assert.doesNotMatch(page, /demo-drive-hub-fleet-mobile\.png/);
});

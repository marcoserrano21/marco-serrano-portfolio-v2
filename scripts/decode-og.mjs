import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
// Binary images are stored as base64 text so they can travel through
// text-only tooling. Sources live in assets-src/ (never deployed);
// decode them into public/ before build in CI and Netlify. Keeping
// the .b64 sources out of public/ stops Next from copying 1.86 MB of
// base64 text into the deployed output next to the decoded images.
const root = fileURLToPath(new URL("..", import.meta.url));
const srcDir = join(root, "assets-src");

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith(".b64")) yield path;
  }
}

let count = 0;
for (const source of walk(srcDir)) {
  const rel = relative(srcDir, source).slice(0, -".b64".length);
  const dest = join(root, "public", rel);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(source, "utf8"), "base64"));
  console.log(`public/${rel} decoded`);
  count += 1;
}
console.log(`${count} assets decoded from assets-src/`);

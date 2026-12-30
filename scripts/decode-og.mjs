import { readdirSync, readFileSync, writeFileSync } from "node:fs";
// Binary images are stored as base64 text so they can travel through
// text-only tooling: public/og.png and the case-study visuals in
// public/work/*.webp. Decode them before build in CI and Netlify.
const b64 = readFileSync(new URL("../public/og.png.b64", import.meta.url), "utf8");
writeFileSync(new URL("../public/og.png", import.meta.url), Buffer.from(b64, "base64"));
console.log("public/og.png decoded");

const workDir = new URL("../public/work/", import.meta.url);
for (const name of readdirSync(workDir)) {
  if (!name.endsWith(".webp.b64")) continue;
  const encoded = readFileSync(new URL(name, workDir), "utf8");
  writeFileSync(new URL(name.slice(0, -".b64".length), workDir), Buffer.from(encoded, "base64"));
  console.log(`public/work/${name.slice(0, -".b64".length)} decoded`);
}

// Brand icons travel the same way: Deep Forest M mark PNGs and favicon.ico.
const publicDir = new URL("../public/", import.meta.url);
for (const name of readdirSync(publicDir)) {
  if (!name.endsWith(".png.b64") && !name.endsWith(".ico.b64")) continue;
  if (name === "og.png.b64") continue;
  const encoded = readFileSync(new URL(name, publicDir), "utf8");
  writeFileSync(new URL(name.slice(0, -".b64".length), publicDir), Buffer.from(encoded, "base64"));
  console.log(`public/${name.slice(0, -".b64".length)} decoded`);
}

// Apply flow binaries (coffee photo + Satoshi) travel as .b64 too.
for (const rel of ["public/apply/coffee-croissant.webp", "public/blog/signal-notes-hero.webp", "public/apply/fonts/satoshi-400.woff2", "public/apply/fonts/satoshi-500.woff2", "public/apply/fonts/satoshi-700.woff2", "public/apply/fonts/satoshi-900.woff2"]) {
  const encoded = readFileSync(new URL(`../${rel}.b64`, import.meta.url), "utf8");
  writeFileSync(new URL(`../${rel}`, import.meta.url), Buffer.from(encoded, "base64"));
  console.log(`${rel} decoded`);
}

// P1 per-page OG cards + resume PDF travel as .b64 too.
for (const name of readdirSync(publicDir)) {
  if (!/^og-(home|orlando|proof|promise|scorecard|resume|apply)\.png\.b64$/.test(name) &&
      name !== "marco-serrano-resume.pdf.b64") continue;
  const encoded = readFileSync(new URL(name, publicDir), "utf8");
  writeFileSync(new URL(name.slice(0, -".b64".length), publicDir), Buffer.from(encoded, "base64"));
  console.log(`public/${name.slice(0, -".b64".length)} decoded`);
}

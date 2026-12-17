import { readFileSync, writeFileSync } from "node:fs";
// public/og.png is stored as base64 text so it can travel through text-only
// tooling. Decode it before build in CI and Netlify.
const b64 = readFileSync(new URL("../public/og.png.b64", import.meta.url), "utf8");
writeFileSync(new URL("../public/og.png", import.meta.url), Buffer.from(b64, "base64"));
console.log("public/og.png decoded");

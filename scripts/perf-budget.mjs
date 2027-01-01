// Performance budget check (P2). $0, Node built-ins only.
// Run after a production build:
//   node scripts/decode-og.mjs && npm run build && node scripts/perf-budget.mjs
// Measures the static export in out/: page HTML, JS/CSS gzip totals,
// largest single chunk, and largest image. This is lab/build data only.
// Field Core Web Vitals (real visitor LCP/INP/CLS) are not available
// from this script and are not invented here; see
// docs/PERFORMANCE-AND-MONITORING.md for how to read them once traffic
// exists. Exit code 1 when a budget is exceeded.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = new URL("../out/", import.meta.url).pathname;

// Budgets set Dec 29 2026 from the measured P2 build, rounded up with
// headroom. Tighten only with a measured win in the same change.
export const BUDGETS = {
  homeHtmlBytes: 56_000,
  applyHtmlBytes: 24_000,
  totalJsGzipBytes: 420_000,
  totalCssGzipBytes: 33_000,
  largestChunkGzipBytes: 85_000,
  largestImageBytes: 340_000,
  ogImageBytes: 40_000,
};

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

function gzipBytes(path) {
  return gzipSync(readFileSync(path), { level: 9 }).length;
}

export function measure(outDir = OUT) {
  const files = walk(outDir);
  const js = files.filter((f) => f.endsWith(".js"));
  const css = files.filter((f) => f.endsWith(".css"));
  const images = files.filter((f) => /\.(png|jpe?g|webp|svg|ico)$/i.test(f));
  const size = (f) => statSync(f).size;
  const rel = (f) => f.slice(outDir.length);
  const largest = (list, metric) =>
    list.reduce(
      (best, f) => (metric(f) > best.bytes ? { file: rel(f), bytes: metric(f) } : best),
      { file: "(none)", bytes: 0 },
    );
  return {
    homeHtmlBytes: size(join(outDir, "index.html")),
    applyHtmlBytes: size(join(outDir, "apply/index.html")),
    totalJsGzipBytes: js.reduce((sum, f) => sum + gzipBytes(f), 0),
    totalCssGzipBytes: css.reduce((sum, f) => sum + gzipBytes(f), 0),
    largestChunk: largest([...js, ...css], gzipBytes),
    largestImage: largest(images, size),
    ogImageBytes: existsSync(join(outDir, "og.png")) ? size(join(outDir, "og.png")) : 0,
    fileCount: files.length,
    totalBytes: files.reduce((sum, f) => sum + size(f), 0),
  };
}

export function checkBudgets(measured, budgets = BUDGETS) {
  const rows = [
    // Missing decoded assets must fail, never pass as 0 bytes: run
    // scripts/decode-og.mjs before building or og.png and the webp
    // screenshots are absent from out/ and budgets look falsely green.
    ["missing og.png (1 = decode step skipped)", measured.ogImageBytes > 0 ? 0 : 1, 0],
    ["missing decoded images (1 = decode step skipped)", measured.largestImage.bytes > 10000 ? 0 : 1, 0],
    ["home HTML", measured.homeHtmlBytes, budgets.homeHtmlBytes],
    ["apply HTML", measured.applyHtmlBytes, budgets.applyHtmlBytes],
    ["total JS (gzip)", measured.totalJsGzipBytes, budgets.totalJsGzipBytes],
    ["total CSS (gzip)", measured.totalCssGzipBytes, budgets.totalCssGzipBytes],
    [
      `largest chunk gzip (${measured.largestChunk.file})`,
      measured.largestChunk.bytes,
      budgets.largestChunkGzipBytes,
    ],
    [
      `largest image (${measured.largestImage.file})`,
      measured.largestImage.bytes,
      budgets.largestImageBytes,
    ],
    ["og.png", measured.ogImageBytes, budgets.ogImageBytes],
  ];
  return rows.map(([label, actual, budget]) => ({
    label,
    actual,
    budget,
    ok: actual <= budget,
  }));
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop());
if (isMain) {
  if (!existsSync(join(OUT, "index.html"))) {
    console.error("out/index.html missing. Run: node scripts/decode-og.mjs && npm run build");
    process.exit(2);
  }
  const measured = measure();
  const rows = checkBudgets(measured);
  console.log(`Static export: ${measured.fileCount} files, ${measured.totalBytes} bytes total`);
  for (const row of rows) {
    console.log(
      `${row.ok ? "PASS" : "FAIL"} ${row.label}: ${row.actual} / ${row.budget} bytes`,
    );
  }
  console.log("Field Core Web Vitals: not measured here (no field data source wired).");
  if (rows.some((row) => !row.ok)) process.exit(1);
}

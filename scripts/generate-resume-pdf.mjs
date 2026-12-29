// Generate public/marco-serrano-resume.pdf (+ .b64 for text tooling)
// from content/resume.ts only. No facts live in this script: it strips
// the TS types/imports, stubs offer.email + pricingLine from
// content/offer.ts, and lays the data out as a plain text PDF
// (built-in Helvetica, selectable text). Re-run after resume edits:
//   node scripts/generate-resume-pdf.mjs
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const offerSrc = readFileSync(new URL("content/offer.ts", root), "utf8");
const email = offerSrc.match(/email: "([^"]+)"/)[1];
const pricingLine = offerSrc.match(/export const pricingLine =\s*"([^"]+)"/)[1];

let src = readFileSync(new URL("content/resume.ts", root), "utf8");
src = src
  .replace(/^import .*$/m, "")
  .replace(/export const (\w+): [^=]+=/g, "const $1 =")
  .replace(/export const /g, "const ");
const load = new Function(
  "offer",
  "pricingLine",
  `${src}; return resume;`,
);
const resume = load({ email }, pricingLine);

// --- layout: lines of {text, size, bold, gap} wrapped to page width ---
const lines = [];
const push = (text, size = 10.5, bold = false, gap = 4) => lines.push({ text, size, bold, gap });
const wrap = (text, size, bold, gap, indent = "") => {
  const max = Math.floor(500 / (size * 0.52)) - indent.length;
  const words = String(text).split(/\s+/);
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) { push(indent + cur, size, bold, 2); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) push(indent + cur, size, bold, gap);
};

push(resume.name, 24, true, 2);
push(`${resume.location} | ${resume.email} | ${resume.linkedin}`, 10, false, 8);
wrap(resume.targetRoles, 11, true, 6);
wrap(resume.summary, 10.5, false, 10);
push("SKILLS", 12, true, 4);
for (const g of resume.skillGroups) wrap(`${g.label}: ${g.skills.join(", ")}`, 10.5, false, 4);
push("SELECTED WORK", 12, true, 4);
for (const w of resume.selectedWork) {
  push(w.title, 11, true, 1);
  wrap(w.detail, 10.5, false, 2);
  if (w.href) push(w.href, 9.5, false, 6);
}
push("EXPERIENCE", 12, true, 4);
for (const j of resume.experience) {
  wrap(`${j.role} - ${j.org} (${j.dates}${j.place ? `, ${j.place}` : ""})`, 11, true, 2);
  for (const p of j.points) wrap(p, 10.5, false, 3, "- ");
}
push("EDUCATION", 12, true, 4);
for (const e of resume.education) {
  wrap([e.credential, e.org, e.dates].filter(Boolean).join(" - "), 11, true, 2);
  if (e.detail) wrap(e.detail, 10.5, false, 6);
}

// --- minimal PDF writer, paginated ---
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
  .replace(/[^\x20-\x7E]/g, "-");
const pages = [[]];
let y = 742;
for (const l of lines) {
  const h = l.size + l.gap + 3;
  if (y - h < 48) { pages.push([]); y = 742; }
  y -= h;
  pages[pages.length - 1].push(
    `BT /${l.bold ? "F2" : "F1"} ${l.size} Tf 56 ${y.toFixed(1)} Td (${esc(l.text)}) Tj ET`,
  );
}
const objects = [];
const add = (body) => { objects.push(body); return objects.length; };
const font1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
const font2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
const pageIds = [];
for (const page of pages) {
  const stream = page.join("\n");
  const contentId = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  pageIds.push(add(
    `<< /Type /Page /Parent PAGES /MediaBox [0 0 612 792] ` +
    `/Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> /Contents ${contentId} 0 R >>`,
  ));
}
const pagesId = add(`<< /Type /Pages /Kids [${pageIds.map((i) => `${i} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
for (const id of pageIds) objects[id - 1] = objects[id - 1].replace("PAGES", `${pagesId} 0 R`);
const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

let pdf = "%PDF-1.4\n";
const offsets = [];
objects.forEach((body, i) => {
  offsets.push(pdf.length);
  pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
});
const xref = pdf.length;
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const o of offsets) pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

const buf = Buffer.from(pdf, "latin1");
writeFileSync(new URL("public/marco-serrano-resume.pdf", root), buf);
writeFileSync(new URL("public/marco-serrano-resume.pdf.b64", root), buf.toString("base64"));
console.log(`resume PDF: ${buf.length} bytes, ${pages.length} page(s)`);

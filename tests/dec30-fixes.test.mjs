import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("desktop shortcuts and stage first",()=>{const s=read("components/DesktopExperience.tsx");
 assert.match(s,/g: "chat", p: "work", n: "about", m: "contact", r: "resume", d: "theme"/);
 assert.match(s,/isContentEditable/); assert.match(s,/aria-keyshortcuts/);
 assert.match(s,/chat: \{ open: false/); assert.match(s,/forceClosed = id === "contact" \|\| id === "chat"/);});
test("privacy inline consent choices",()=>{const s=read("components/ConsentChoiceControl.tsx");
 assert.match(s,/Accept analytics/); assert.match(s,/pick\("declined"\)/);
 assert.match(read("components/ConsentBanner.tsx"),/startsWith\("\/privacy"\)/);});
test("apply type, proof alignment, magnetic demo",()=>{
 assert.match(read("app/apply/apply.css"),/--apply-font: var\(--font-sans\)/);
 const css=read("app/globals.css"); assert.match(css,/\.op-demo-actions\{[^}]*flex-wrap:nowrap/);
 assert.match(css,/\.case-live-btn\.is-magnetic:hover/);
 assert.match(read("components/CaseStudyView.tsx"),/case-live-btn is-magnetic/);});

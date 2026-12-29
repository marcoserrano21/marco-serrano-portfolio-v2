import test from "node:test"; import assert from "node:assert/strict"; import {readFileSync} from "node:fs";
const p=readFileSync(new URL("../content/projects.ts",import.meta.url),"utf8");
const seg=p.slice(p.indexOf('slug: "realcost"'),p.indexOf('slug: "locked-in"'));
test("realcost public proof, no internal receipts",()=>{
  for(const s of ["On device","Price + band","44px / AA","realcost-xi.vercel.app","Share you can trust","Recipient-first","no account needed"])assert.ok(seg.includes(s),s);
  for(const s of ["simulated","90/90","6448417","Unmeasured","PR #"])assert.ok(!seg.toLowerCase().includes(s.toLowerCase()),s);
});

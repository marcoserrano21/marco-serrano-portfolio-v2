import test from "node:test"; import assert from "node:assert/strict"; import {readFileSync} from "node:fs";
const p=readFileSync(new URL("../content/projects.ts",import.meta.url),"utf8");
test("realcost dec27 honest",()=>{for(const s of ["simulated 10-user audit","90/90","Unmeasured","not yet measured","social experiment","realcost-xi.vercel.app"])assert.ok(p.includes(s),s); assert.ok(!p.includes("Watch whether friends finish"))});

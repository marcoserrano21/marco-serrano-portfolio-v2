import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const globals = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
function luminance(hex){const[r,g,b]=[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4});return 0.2126*r+0.7152*g+0.0722*b}
function contrast(a,b){const[hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x);return(hi+0.05)/(lo+0.05)}
test("dock surface flips with theme: light cream-white, dark forest",()=>{
  assert.match(tokens,/--desk-surface: rgba\(255, 255, 255, 0\.88\);/);
  assert.match(tokens,/--desk-surface: #10231B;/);
});
test("dock labels flip: forest on light dock, cream/sprout on dark dock",()=>{
  assert.match(globals,/html\[data-palette="deep-forest"\]:not\(\[data-theme="dark"\]\) \.dock-slot\.is-active \.dock-label\{color:#10231B\}/);
  assert.match(globals,/html\[data-theme="dark"\]\[data-palette="deep-forest"\] \.dock-label,/);
});
test("dock label colors pass AA both modes",()=>{
  assert.ok(contrast("#10231B","#FFFFFF")>=7);
  assert.ok(contrast("#3E5548","#FFFFFF")>=4.5);
  assert.ok(contrast("#F7F6F3","#10231B")>=7);
  assert.ok(contrast("#D8F3A5","#10231B")>=7);
});

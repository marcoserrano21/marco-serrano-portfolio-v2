import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const globals = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("dock surface is forest in Deep Forest light and dark", () => {
  const surfaces = tokens.match(/--desk-surface: #10231B;/g) || [];
  assert.ok(surfaces.length >= 2, "light and dark dock surfaces are forest");
});

test("dock labels are cream, active sprout, in Deep Forest both modes", () => {
  assert.match(
    globals,
    /html\[data-palette="deep-forest"\] \.dock-label,[\s\S]*?color:#F7F6F3;font-size:11px;font-weight:650;/,
  );
  assert.match(
    globals,
    /html\[data-palette="deep-forest"\] \.dock-slot\.is-active \.dock-label\{\s*color:#D8F3A5;/,
  );
  assert.match(
    globals,
    /html\[data-palette="deep-forest"\] \.dock-slot\.is-active::after\{\s*background:#D8F3A5;/,
  );
});

test("dock label colors pass AA on the forest dock", () => {
  assert.ok(contrast("#F7F6F3", "#10231B") >= 7, "cream label");
  assert.ok(contrast("#D8F3A5", "#10231B") >= 7, "sprout active label");
  // Active slot tint: 16% sprout over forest stays readable too.
  assert.ok(contrast("#D8F3A5", "#2C4636") >= 4.5, "sprout on active tint");
});

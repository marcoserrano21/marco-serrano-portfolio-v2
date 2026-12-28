// Ranked fixes (items 1-6) static and functional gates.
// Plain node:test plus fs reads, no extra dependencies.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { pickTurnChoices } from "../lib/gonSuggestions.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

const css = read("app/globals.css");
const win = read("components/DesktopWindow.tsx");
const exp = read("components/DesktopExperience.tsx");
const chat = read("components/Chat.tsx");
const music = read("components/MusicPlayer.tsx");
const conv = read("content/conversation.ts");
const corpus = read("lib/gonCorpus.ts");

function rule(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = [...source.matchAll(new RegExp(`(?<!,)\\n\\s*${escaped}\\s*\\{([^}]*)\\}`, "g"))];
  assert.ok(matches.length > 0, `missing CSS rule for ${selector}`);
  return matches[0][1];
}

function allRules(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = [...source.matchAll(new RegExp(`(?<!,)\\n\\s*${escaped}\\s*\\{([^}]*)\\}`, "g"))];
  assert.ok(matches.length > 0, `missing CSS rule for ${selector}`);
  return matches.map((m) => m[1]).join("\n");
}

function mediaBlock(source, query) {
  const start = source.indexOf(query);
  assert.ok(start >= 0, `missing media block: ${query}`);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  assert.fail(`unclosed media block: ${query}`);
}

const wordCount = (s) => s.trim().split(/\s+/).filter(Boolean).length;

test("item 1: window resize handles extend outward with 24px edges and 44x44 corners", () => {
  assert.match(win, /<div className="desk-window-inner">/);
  assert.ok(
    win.indexOf("desk-window-inner") < win.indexOf("desk-resize-"),
    "resize handles must be siblings after .desk-window-inner",
  );
  assert.match(win, /matchMedia\("\(min-width: 768px\) and \(max-width: 1024px\)"\)\.matches/);

  const outer = rule(css, ".desk-window");
  assert.match(outer, /overflow:\s*visible;/);
  assert.match(outer, /background:\s*transparent;/);

  const inner = rule(css, ".desk-window-inner");
  assert.match(inner, /position:\s*absolute;/);
  assert.match(inner, /inset:\s*0;/);
  assert.match(inner, /overflow:\s*hidden;/);
  assert.match(inner, /border:\s*1px solid var\(--glass-edge\);/);
  assert.match(inner, /border-radius:\s*16px;/);

  assert.match(rule(css, ".desk-resize"), /background:\s*transparent;/);
  assert.match(rule(css, ".desk-resize-n"), /top:\s*-12px;[^}]*left:\s*44px;[^}]*right:\s*44px;[^}]*height:\s*24px;[^}]*cursor:\s*ns-resize;/);
  assert.match(rule(css, ".desk-resize-s"), /bottom:\s*-12px;[^}]*left:\s*44px;[^}]*right:\s*44px;[^}]*height:\s*24px;[^}]*cursor:\s*ns-resize;/);
  assert.match(rule(css, ".desk-resize-e"), /top:\s*44px;[^}]*right:\s*-12px;[^}]*bottom:\s*44px;[^}]*width:\s*24px;[^}]*cursor:\s*ew-resize;/);
  assert.match(rule(css, ".desk-resize-w"), /top:\s*44px;[^}]*left:\s*-12px;[^}]*bottom:\s*44px;[^}]*width:\s*24px;[^}]*cursor:\s*ew-resize;/);
  assert.match(rule(css, ".desk-resize-nw"), /top:\s*-30px;[^}]*left:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*cursor:\s*nwse-resize;/);
  assert.match(rule(css, ".desk-resize-ne"), /top:\s*-30px;[^}]*right:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*cursor:\s*nesw-resize;/);
  assert.match(rule(css, ".desk-resize-sw"), /bottom:\s*-30px;[^}]*left:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*cursor:\s*nesw-resize;/);
  assert.match(rule(css, ".desk-resize-se"), /bottom:\s*-30px;[^}]*right:\s*-30px;[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*cursor:\s*nwse-resize;/);

  // Derived north-handle notch geometry must clear the full 44px traffic cluster.
  const pxNum = (body, re, label) => {
    const m = body.match(re);
    assert.ok(m, `missing ${label} in CSS rule`);
    return Number(m[1]);
  };
  const titlebar = rule(css, ".desk-window-titlebar");
  const controls = rule(css, ".window-controls");
  const ctrl = rule(css, ".window-ctrl");
  const north = rule(css, ".desk-resize-n");

  const innerBorder = pxNum(inner, /border:\s*(\d+)px\b/, ".desk-window-inner border");
  const titlebarHeight = pxNum(titlebar, /height:\s*(\d+)px;/, ".desk-window-titlebar height");
  const titlebarPadX = pxNum(titlebar, /padding:\s*\d+(?:px)?\s+(\d+)px;/, ".desk-window-titlebar horizontal padding");
  const titlebarBorderBottom = pxNum(titlebar, /border-bottom:\s*(\d+)px\b/, ".desk-window-titlebar border-bottom");
  const controlsMarginLeft = pxNum(controls, /margin-left:\s*(\d+)px;/, ".window-controls margin-left");
  const controlsGap = pxNum(controls, /gap:\s*(\d+)px;/, ".window-controls gap");
  const btnWidth = pxNum(ctrl, /width:\s*(\d+)px;/, ".window-ctrl width");
  const btnHeight = pxNum(ctrl, /height:\s*(\d+)px;/, ".window-ctrl height");
  const handleTop = pxNum(north, /top:\s*(-?\d+)px;/, ".desk-resize-n top");
  const handleLeft = pxNum(north, /left:\s*(\d+)px;/, ".desk-resize-n left");
  const handleHeight = pxNum(north, /height:\s*(\d+)px;/, ".desk-resize-n height");

  const clipMatch = north.match(
    /clip-path:\s*polygon\(\s*0 0,\s*100% 0,\s*100% 100%,\s*(\d+)px 100%,\s*(\d+)px (\d+)px,\s*0 (\d+)px\s*\);/,
  );
  assert.ok(clipMatch, ".desk-resize-n must define a polygon clip-path notch over the traffic cluster");
  const [, notchEndRaw, notchEnd2Raw, notchFloorRaw, notchFloor2Raw] = clipMatch;
  const notchEnd = Number(notchEndRaw);
  const notchEnd2 = Number(notchEnd2Raw);
  const notchFloor = Number(notchFloorRaw);
  const notchFloor2 = Number(notchFloor2Raw);
  assert.equal(notchEnd, notchEnd2, ".desk-resize-n notch vertical edge must align");
  assert.equal(notchFloor, notchFloor2, ".desk-resize-n notch horizontal edge must align");

  const trafficClusterEnd = innerBorder + titlebarPadX + controlsMarginLeft + 3 * btnWidth + 2 * controlsGap;
  assert.ok(
    handleLeft + notchEnd >= trafficClusterEnd,
    `notch end (${handleLeft + notchEnd}px) must be >= traffic cluster end (${trafficClusterEnd}px)`,
  );
  assert.ok(
    notchEnd < 360 - 2 * handleLeft,
    `notch end (${notchEnd}px) must leave north edge draggable at min window width 360px`,
  );

  const buttonTop = innerBorder + (titlebarHeight - titlebarBorderBottom - btnHeight) / 2;
  assert.ok(
    handleTop + notchFloor <= buttonTop,
    `notch floor (${handleTop + notchFloor}px) must be <= traffic button top (${buttonTop}px)`,
  );
  assert.ok(notchFloor >= Math.abs(handleTop), `notch floor (${notchFloor}px) must cover the strip above the window top`);
  assert.ok(notchFloor < handleHeight, `notch floor (${notchFloor}px) must be < handle height (${handleHeight}px)`);

  assert.ok(!/\.is-chat-window\s+\.desk-resize/.test(css), "old 10px chat resize overrides must be removed");
  assert.match(rule(css, ".window-controls"), /margin-left:\s*14px;/);
  assert.match(rule(css, ".is-chat-window .composer-bar"), /z-index:\s*7;/);
  assert.match(rule(css, ".is-chat-window .composer-dock"), /padding:\s*12px 14px/);

  const tablet = mediaBlock(css, "@media (min-width: 768px) and (max-width: 1024px)");
  assert.match(tablet, /\.desk-resize\s*\{\s*display:\s*none;\s*\}/);
  assert.match(tablet, /\.desk-window \.desk-window-inner,\s*\.desk-window\.is-maximized \.desk-window-inner\s*\{[^}]*border-radius:\s*20px;/);

  const reduced = mediaBlock(css, "@media (prefers-contrast: more), (prefers-reduced-transparency: reduce)");
  assert.match(reduced, /\.desk-window-inner/);

  const print = mediaBlock(css, "@media print");
  assert.match(print, /\.desk-resize/);
  assert.match(print, /\.desk-window-inner/);
});

test("item 2: adjacent interactive controls have >= 8px breathing gaps", () => {
  for (const sel of [
    ".window-controls",
    ".menubar-music-pill",
    ".choice-sheet",
    ".cmd-list",
    ".cmd-group",
    ".music-list",
    ".music-transport",
    ".everything-group",
    ".dock",
    ".bento-socials",
    ".notes-sidebar",
  ]) {
    const body = rule(css, sel);
    const gap = body.match(/gap:\s*(\d+)px;/);
    assert.ok(gap && Number(gap[1]) >= 8, `${sel} must have gap >= 8px, got: ${gap?.[0] ?? "none"}`);
  }

  assert.match(rule(css, ".choice-sheet"), /display:\s*grid;/);
  assert.match(rule(css, ".choice-sheet"), /padding:\s*8px;/);
  assert.match(rule(css, ".choice-row"), /border:\s*1px solid var\(--app-border\);/);
  assert.match(rule(css, ".choice-row"), /border-radius:\s*12px;/);
  assert.ok(!/choice-row[^"]*\bborder-b\b/.test(chat), "Chat choice rows must not rely on border-b dividers");

  assert.match(rule(css, ".cmd-list"), /display:\s*grid;/);
  assert.match(rule(css, ".cmd-group"), /display:\s*grid;/);
  assert.match(exp, /<div key=\{group\} className="cmd-group">/);

  assert.match(rule(css, ".everything-group"), /display:\s*grid;/);
  assert.match(rule(css, ".everything-group"), /padding:\s*8px;/);
  const everyRow = rule(css, ".everything-row");
  assert.match(everyRow, /border-radius:\s*10px;/);
  assert.ok(!/border-bottom:/.test(everyRow), ".everything-row must not rely on border-bottom dividers");
});

test("item 3: no duplicate visible Live or Resume labels on the same screen", () => {
  assert.match(exp, />\s*Demo Drive Hub live ↗\s*</);
  assert.match(exp, /`\$\{project\.title\} live ↗`/);
  assert.ok(!/>\s*Live ↗\s*</.test(exp), "stage must not render bare 'Live ↗' labels");
  assert.ok(!/\? "Folder" : "Live"\} ↗/.test(exp), "Projects window must not render generic Folder/Live pills");

  const navBlock = chat.slice(chat.indexOf("const navLinks"), chat.indexOf("const displayTurns"));
  assert.match(navBlock, /\["Marco's resume",\s*"resume"\]/);
  assert.ok(!navBlock.includes('["Resume", "resume"]'), "Everything sheet must not duplicate dock 'Resume' label");
  const resumeMatches = navBlock.match(/"resume"/g) ?? [];
  assert.equal(resumeMatches.length, 1, "Everything sheet must have exactly one Resume entry");
});

test("item 4: Gon work density is tight and visible suggestions cap at 4 total", () => {
  const workStart = conv.indexOf("  work: {");
  const workBlock = conv.slice(workStart, conv.indexOf("  services: {", workStart));
  const convWorkText = workBlock.match(/text:\s*"([^"]+)"/)?.[1] ?? "";
  const convWords = wordCount(convWorkText);
  assert.ok(convWords >= 40 && convWords <= 58, `conversation.ts work message must be 40-58 words, got ${convWords}`);
  assert.ok(convWorkText.includes("Easy Mode (killed concept, kept as portfolio proof only"));
  assert.match(convWorkText, /concepts,\s*not clients/i);
  assert.match(convWorkText, /coursework/i);

  const corpusWorkBlock = corpus.slice(corpus.indexOf('id: "work-overview"'), corpus.indexOf('id: "coursework-overview"'));
  const corpusWorkText = corpusWorkBlock.match(/text:\s*"([^"]+)"/)?.[1] ?? "";
  const corpusWords = wordCount(corpusWorkText);
  assert.ok(corpusWords >= 40 && corpusWords <= 58, `gonCorpus.ts work-overview must be 40-58 words, got ${corpusWords}`);
  assert.ok(
    corpusWorkText.includes("Easy Mode (killed concept, kept as portfolio proof only, sample data, not a live or selected product)"),
  );
  assert.ok(corpusWorkText.includes("Demo Drive Hub"));
  assert.ok(corpusWorkText.includes("Virtual Office"));

  const workChoices = [
    { label: "Virtual Office", next: "virtual-office" },
    { label: "Concept demos (7 local businesses)", next: "spec-demos" },
    { label: "RealCost", next: "realcost" },
    { label: "Digital marketing coursework", next: "coursework" },
    { label: "Demo Drive Hub", next: "demo-drive-hub" },
    { label: "Locked-In", next: "locked-in" },
    { label: "Easy Mode (killed concept)", next: "easy-mode" },
    { label: "The Shape of AI Anxiety", next: "the-shape-of-ai-anxiety" },
  ];

  for (const mobile of [false, true]) {
    // Start turn cap (even if caller passes 2 follow-ups)
    const start = pickTurnChoices({
      nodeId: "start",
      topic: "start",
      baseChoices: [
        { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
        { label: "Show me the work", next: "work" },
        { label: "Who is Marco?", next: "personal" },
      ],
      baseFollowUps: [
        { label: "Concept demos", next: "spec-demos" },
        { label: "Okay, what does it cost?", next: "services" },
      ],
      turnIndex: 0,
      mobile,
    });
    assert.ok(
      start.choices.length + (start.followUps?.length ?? 0) <= 4,
      `start turn exceeds 4 visible suggestions (mobile=${mobile})`,
    );

    // Work directory rotating window of 4, covering all 8 projects across 2 consecutive turns
    const w1 = pickTurnChoices({ nodeId: "work", topic: "work", baseChoices: workChoices, turnIndex: 1, mobile });
    const w2 = pickTurnChoices({
      nodeId: "work",
      topic: "work",
      baseChoices: workChoices,
      previousChoiceSetKey: w1.setKey,
      turnIndex: 2,
      mobile,
    });
    assert.equal(w1.choices.length, 4);
    assert.equal(w2.choices.length, 4);
    assert.equal(w1.followUps, undefined);
    assert.equal(w2.followUps, undefined);
    assert.notEqual(w1.setKey, w2.setKey);
    const seen = new Set([...w1.choices, ...w2.choices].map((c) => c.next));
    assert.equal(seen.size, 8, `two work turns must reach all 8 projects (mobile=${mobile})`);

    // Other node types stay <= 4 total
    for (const nodeId of ["demo-drive-hub", "personal", "services", "unknown-x"]) {
      const r = pickTurnChoices({ nodeId, topic: nodeId, turnIndex: 3, mobile });
      assert.ok(
        r.choices.length + (r.followUps?.length ?? 0) <= 4,
        `${nodeId} exceeds 4 visible suggestions (mobile=${mobile})`,
      );
    }
  }

  assert.ok(!chat.includes("composerChips"), "desktop composer chip row must be removed from Chat.tsx");
  assert.ok(!chat.includes("suggest-row"), "Chat.tsx must not render suggest-row");
});

test("item 5: desktop menu bar music control is text-only with matching placeholder width", () => {
  const menubarStart = music.indexOf('className="menubar-music"');
  assert.ok(menubarStart >= 0, "missing menubar music markup");
  const menubar = music.slice(menubarStart);

  assert.match(menubar, /aria-label=\{playing \? `Pause \$\{track\.title\}` : `Play \$\{track\.title\}`\}/);
  assert.match(menubar, /\{playing \? "Pause" : "Play"\}/);
  assert.ok(!/<svg\b/.test(menubar), "menubar music must have no SVG icons");
  assert.ok(!/<img\b/.test(menubar), "menubar music must have no album thumb image");
  assert.ok(!menubar.includes("EqualizerBars"), "menubar music must have no equalizer bars");
  assert.ok(!menubar.includes("menubar-music-thumb"), "menubar music thumb must be removed");

  // Popover and inline player keep cover art and equalizer.
  const playerCard = music.slice(music.indexOf("const playerCard ="), menubarStart);
  assert.match(playerCard, /className="music-cover"/);
  assert.match(playerCard, /EqualizerBars/);

  // Placeholder and pill share width so lazy arrival cannot shift the bar.
  assert.match(rule(css, ".menubar-music-placeholder"), /width:\s*148px;/);
  assert.match(allRules(css, ".menubar-music"), /min-width:\s*148px;/);
  assert.match(rule(css, ".menubar-music-pill"), /min-width:\s*148px;/);
});

test("item 6: short desktop viewports fit all stage tiles without shrinking targets below 44px", () => {
  const short = mediaBlock(css, "@media (min-width: 1025px) and (max-height: 780px)");
  const wall = short.match(/\.studio-wall\s*\{([^}]*)\}/)?.[1] ?? "";
  const insetMatch = wall.match(/inset:\s*(\d+)px\s+\d+px\s+(\d+)px/);
  assert.ok(insetMatch, "short desktop block must set .studio-wall inset");
  const wallAt700 = 700 - Number(insetMatch[1]) - Number(insetMatch[2]);
  assert.ok(wallAt700 >= 508, `wall height at 1440x700 must be >= 508px, got ${wallAt700}`);

  assert.match(short, /\.bento-stage\s*\{[^}]*min-height:\s*0;/);
  assert.match(short, /\.bento-card\s*\{[^}]*min-height:\s*0;/);

  for (const match of short.matchAll(/(?:min-height|height|width):\s*(\d+)px/g)) {
    const px = Number(match[1]);
    if (px === 0) continue;
    const before = short.slice(0, match.index);
    const lastOpen = before.lastIndexOf("{");
    const lastClose = before.lastIndexOf("}");
    const selector = before.slice(lastClose + 1, lastOpen).trim();
    if (selector === ".studio-meta") continue;
    assert.ok(px >= 44, `short desktop rule (${selector}) sets sub-44px dimension: ${match[0]}`);
  }
  for (const match of short.matchAll(/gap:\s*(\d+)px/g)) {
    const px = Number(match[1]);
    assert.ok(
      px >= 8 || short.slice(0, match.index).lastIndexOf(".bento-hero-top") > short.slice(0, match.index).lastIndexOf("}") ||
        short.slice(0, match.index).lastIndexOf(".bento-proof-copy") > short.slice(0, match.index).lastIndexOf("}") ||
        short.slice(0, match.index).lastIndexOf(".bento-proof-stats > div") > short.slice(0, match.index).lastIndexOf("}") ||
        short.slice(0, match.index).lastIndexOf(".bento-offer-copy") > short.slice(0, match.index).lastIndexOf("}") ||
        short.slice(0, match.index).lastIndexOf(".dock-slot") > short.slice(0, match.index).lastIndexOf("}"),
      `short desktop interactive gap must be >= 8px: ${match[0]}`,
    );
  }

  // Existing 1440x900 compact block stays intact.
  const mid = mediaBlock(css, "@media (min-width: 768px) and (max-height: 940px)");
  assert.match(mid, /\.studio-wall\s*\{[^}]*top:\s*108px;/);
});

test("item 7: Everything sheet caps max-height to scrim container and clears desktop bottom margin", () => {
  const base = rule(css, ".everything-sheet");
  assert.match(base, /max-height:\s*min\(86dvh,\s*640px,\s*100%\);/);
  assert.match(base, /overflow-y:\s*auto;/);

  const media701 = mediaBlock(css, "@media (min-width: 701px)");
  const desktopSheet = rule(media701, ".everything-sheet");
  const marginMatch = desktopSheet.match(/margin:\s*0 auto (\d+)px;/);
  assert.ok(marginMatch, "desktop .everything-sheet must declare margin: 0 auto <bottom>px;");
  const bottomMargin = Number(marginMatch[1]);

  const capMatch = desktopSheet.match(/max-height:\s*min\(86dvh,\s*640px,\s*calc\(100% - (\d+)px\)\);/);
  assert.ok(capMatch, "desktop .everything-sheet must cap max-height by calc(100% - <inset>px)");
  const insetPx = Number(capMatch[1]);
  assert.ok(
    insetPx >= bottomMargin,
    `desktop .everything-sheet container inset (${insetPx}px) must be >= bottom margin (${bottomMargin}px)`,
  );
});

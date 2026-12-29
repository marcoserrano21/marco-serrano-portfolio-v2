// Dec 19 2026 preview checks: combined spec-demos case study, Founding Client
// Discovery CTA rename, Gon personal Q&A & honest non-invention, and zero
// em dashes / school mentions across source files.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { answerQuery } from "../lib/gonBrain.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

function walk(rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).flatMap((name) => {
    const child = join(rel, name);
    if (statSync(join(root, child)).isDirectory()) return walk(child);
    return /\.(ts|tsx|mjs)$/.test(name) ? [child] : [];
  });
}

const sourceFiles = ["app", "content", "components", "lib"].flatMap(walk);
const sourceByFile = new Map(sourceFiles.map((file) => [file, read(file)]));

test("spec-demos project exists with 7 live concept demos, screenshots, and honest labels", () => {
  const projects = read("content/projects.ts");
  assert.match(projects, /\|\s*"spec-demos"/, "ProjectSlug union must include spec-demos");
  assert.match(projects, /slug:\s*"spec-demos"/, "projects array must include spec-demos");
  assert.match(projects, /"spec-demos"/, "selectedProjectSlugs must include spec-demos");

  const start = projects.indexOf('slug: "spec-demos"');
  const nextSlug = projects.indexOf('slug: "the-shape-of-ai-anxiety"', start);
  const block = projects.slice(start, nextSlug);

  for (const name of ["UB Hair Salon & Spa", "Maid To Clean Orlando", "Lam's Mobile Detailing", "AD Cleaning Orlando", "Trio Salon and Boutique", "FRBJJ Lake Nona", "Leal Marston Salon"]) {
    assert.ok(block.includes(name), `spec-demos missing demo ${name}`);
  }
  for (const url of [
    "https://serrano-ub-hair.pages.dev/",
    "https://serrano-maid-to-clean.pages.dev/",
    "https://serrano-lams-detailing.pages.dev/",
    "https://serrano-ad-cleaning.pages.dev/",
    "https://serrano-trio.pages.dev/",
    "https://serrano-frbjj.pages.dev/",
    "https://serrano-leal-marston.pages.dev/",
  ]) {
    assert.ok(block.includes(url), `spec-demos missing live URL ${url}`);
  }
  for (const src of [
    "/work/spec-demo-ub-hair.webp",
    "/work/spec-demo-maid-to-clean.webp",
    "/work/spec-demo-lams-detailing.webp",
    "/work/spec-demo-ad-cleaning.webp",
    "/work/spec-demo-trio.webp",
    "/work/spec-demo-frbjj.webp",
    "/work/spec-demo-leal-marston.webp",
  ]) {
    assert.ok(block.includes(src), `spec-demos missing screenshot path ${src}`);
    // Binaries travel as .b64 text (see scripts/decode-og.mjs), so a
    // fresh checkout has the .b64 until the decode step runs at build.
    const file = join(root, "public", src);
    const stored = existsSync(file) ? file : `${file}.b64`;
    assert.ok(existsSync(stored), `screenshot file missing on disk: ${src}`);
    const bytes = stored.endsWith(".b64")
      ? Buffer.from(readFileSync(stored, "utf8"), "base64")
      : readFileSync(stored);
    assert.ok(bytes.length > 1000, `screenshot suspiciously small: ${src}`);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", `screenshot is not WebP: ${src}`);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", `screenshot is not WebP: ${src}`);
  }
  assert.match(block, /width:\s*1200,\s*\n\s*height:\s*844/);
  assert.match(block, /Not clients\. No results claimed\./i);
  assert.match(block, /0.*Clients claimed|0 clients claimed/i);
  assert.match(block, /sample data labeled/i);
  assert.match(block, /Dec 17 to 23, 2026/);
});

test("spec-demos is wired into stage, sitemap, conversation, and CaseStudyView CTA", () => {
  assert.match(read("lib/site.ts"), /"spec-demos"/);
  assert.match(read("app/sitemap.ts"), /selectedProjectSlugs/);
  assert.match(read("components/DesktopExperience.tsx"), /moreShippedSlugs = selectedProjectSlugs\.slice\(0, 4\)/);
  assert.match(read("content/conversation.ts"), /"spec-demos":\s*projectNode/);

  const view = read("components/CaseStudyView.tsx");
  assert.match(view, /project\.demos/);
  assert.match(view, /case-demo-card/);
  assert.match(view, /loading="lazy"/);
  assert.match(view, /width=\{demo\.visual\.width\}/);
  assert.match(view, /height=\{demo\.visual\.height\}/);
  assert.match(view, /aspectRatio:\s*`\$\{demo\.visual\.width\} \/ \$\{demo\.visual\.height\}`/);
  assert.match(view, /Want one built for your business\? Start with Founding Client Discovery, \$400\./);
  assert.match(view, /onContact/);
  assert.match(view, /href="\/apply\/">/);
  assert.match(view, /calendlyUrl/);
});

test("Founding Client Discovery rename is applied and old phrasing is removed", () => {
  const mustHavePhrase = [
    "content/offer.ts",
    "lib/site.ts",
    "app/page.tsx",
    "app/teardown/page.tsx",
    "components/ContactForm.tsx",
    "components/DesktopExperience.tsx",
    "components/Chat.tsx",
    "content/gonKnowledge.ts",
    "content/conversation.ts",
  ];
  for (const file of mustHavePhrase) {
    assert.ok(
      read(file).includes("Founding Client Discovery"),
      `${file} should include "Founding Client Discovery"`,
    );
  }

  const oldHits = [];
  for (const [file, text] of sourceByFile) {
    if (/\$400 founding/i.test(text)) oldHits.push(`${file}: "$400 founding"`);
    if (/founding Discovery/i.test(text)) oldHits.push(`${file}: "founding Discovery"`);
  }
  assert.deepEqual(oldHits, [], `old unclear founding phrasing remains:\n${oldHits.join("\n")}`);
});

test("zero em dashes and zero Full Sail mentions across source (case-insensitive)", () => {
  const hits = [];
  for (const [file, text] of sourceByFile) {
    if (text.includes("\u2014")) hits.push(`${file}: em dash`);
    if (/full sail/i.test(text)) hits.push(`${file}: Full Sail`);
  }
  assert.deepEqual(hits, [], `forbidden text found:\n${hits.join("\n")}`);
});

const personalAndOfferChunks = [
  {
    id: "offer-pricing",
    topic: "services",
    title: "Serrano Signal pricing",
    text: "Here is the full price list. Founding Client Discovery: $400 (regular $600, first 3 clients, 7 to 10 days), Design $1,500 (14 to 21 days), Launch $900 (14 days).",
    keywords: ["price", "pricing", "cost", "rate", "how much", "founding", "discovery"],
    facets: ["price"],
  },
  {
    id: "personal-pets",
    topic: "pets",
    title: "Marco's pets",
    text: "Marco has three pets at home in Orlando, Florida: Penny the dog, plus Pixel and Spock the cats.",
    keywords: ["pet", "pets", "animals", "penny", "pixel", "spock"],
    facets: ["pets"],
  },
  {
    id: "personal-dog",
    topic: "pets",
    title: "Marco's dog",
    text: "Marco's dog is named Penny.",
    keywords: ["dog", "penny", "pet", "pets"],
    facets: ["pets"],
  },
  {
    id: "personal-cats",
    topic: "pets",
    title: "Marco's cats",
    text: "Marco's two cats are named Pixel and Spock.",
    keywords: ["cat", "cats", "pixel", "spock", "pet", "pets"],
    facets: ["pets"],
  },
  {
    id: "personal-anime",
    topic: "anime",
    title: "Marco's favorite anime",
    text: "Marco's favorite anime is Hunter x Hunter, which is why his portfolio helper is named Gon. His rotation also includes Jujutsu Kaisen, One Punch Man, and Code Geass.",
    keywords: ["anime", "favorite anime", "jujutsu kaisen", "hunter x hunter", "one punch man", "code geass"],
    facets: ["anime"],
  },
  {
    id: "personal-teams",
    topic: "teams",
    title: "Marco's teams",
    text: "Marco roots for the LA Lakers, the 49ers, and Paper Rex.",
    keywords: ["team", "teams", "sports", "la lakers", "lakers", "49ers", "niners", "paper rex"],
    facets: ["teams"],
  },
  {
    id: "personal-games",
    topic: "games",
    title: "Marco's games",
    text: "Marco plays Valorant, Marvel Rivals, and CS:GO.",
    keywords: ["game", "games", "gaming", "valorant", "marvel rivals", "cs:go", "csgo"],
    facets: ["games"],
  },
  {
    id: "personal-food",
    topic: "food",
    title: "Marco's favorite food",
    text: "Marco's favorite food is any Filipino food. Born in the Philippines, so he comes by it honestly.",
    keywords: ["food", "favorite food", "eat", "meal", "dish", "filipino food"],
    facets: ["food"],
  },
  {
    id: "personal-origin",
    topic: "origin",
    title: "Marco's background and birthplace",
    text: "Marco was born in the Philippines. He is Filipino, his family is in California, and he moved from California to Florida in 2021.",
    keywords: ["birthplace", "born", "origin", "from", "hometown", "filipino", "philippines", "california", "florida", "2021"],
    facets: ["origin"],
  },
  {
    id: "personal-place",
    topic: "origin",
    title: "Marco's favorite place",
    text: "Marco's favorite place is home. Seriously, Hawai'i, because he felt like he belonged there. He lives in Orlando, Florida with his girlfriend.",
    keywords: ["favorite place", "place", "travel", "city", "hawaii", "hawai'i", "home"],
    facets: ["origin"],
  },
  {
    id: "personal-joke",
    topic: "joke",
    title: "Gon tells a joke",
    text: 'A local website walks into a bar and says "Call [PHONE NUMBER]." The bartender says, "I would, but your contact flow left me on read."',
    keywords: ["joke", "funny", "laugh", "humor"],
    facets: ["smalltalk"],
  },
  {
    id: "personal-greeting",
    topic: "greeting",
    title: "Hello from Gon",
    text: "Hey, I am Gon, Marco's portfolio guide. Ask about Founding Client Discovery pricing, concept demos, shipped work, or Marco himself.",
    keywords: ["hello", "hey", "hi", "how are you"],
    facets: ["smalltalk"],
  },
];

test("Gon retrieval handles personal Q&A, follow-ups, honest non-invention, and pricing guardrail", () => {
  const pets = answerQuery("Tell me about Marco's pets", personalAndOfferChunks);
  assert.equal(pets.unknown, false);
  assert.match(pets.text, /Penny/);
  assert.match(pets.text, /Pixel/);
  assert.match(pets.text, /Spock/);

  const dog = answerQuery("What is his dog's name?", personalAndOfferChunks);
  assert.match(dog.text, /Penny/);
  const catsFollow = answerQuery("what about the cats?", personalAndOfferChunks, { topic: dog.topic });
  assert.match(catsFollow.text, /Pixel/);
  assert.match(catsFollow.text, /Spock/);

  const teamFollow = answerQuery("and his team?", personalAndOfferChunks, { topic: "pets" });
  assert.match(teamFollow.text, /LA Lakers/);
  assert.match(teamFollow.text, /49ers/);
  assert.match(teamFollow.text, /Paper Rex/);

  const anime = answerQuery("What is his favorite anime?", personalAndOfferChunks);
  assert.match(anime.text, /favorite anime is Hunter x Hunter/i);
  assert.match(anime.text, /named Gon/i);
  for (const show of ["Jujutsu Kaisen", "Hunter x Hunter", "One Punch Man", "Code Geass"]) {
    assert.ok(anime.text.includes(show), `anime answer missing ${show}`);
  }

  const food = answerQuery("What is Marco's favorite food?", personalAndOfferChunks);
  assert.match(food.text, /any Filipino food/i);

  const birthplace = answerQuery("Where was Marco born?", personalAndOfferChunks);
  assert.match(birthplace.text, /born in the Philippines/i);
  assert.match(birthplace.text, /Filipino/);
  assert.match(birthplace.text, /California/);
  assert.match(birthplace.text, /2021/);

  const place = answerQuery("What is Marco's favorite place?", personalAndOfferChunks);
  assert.match(place.text, /favorite place is home/i);
  assert.match(place.text, /Hawai'i/);
  assert.match(place.text, /belonged there/i);

  const greeting = answerQuery("hello", personalAndOfferChunks);
  assert.equal(greeting.unknown, false);
  assert.match(greeting.text, /Gon/);

  const joke = answerQuery("tell me a joke", personalAndOfferChunks);
  assert.equal(joke.unknown, false);
  assert.match(joke.text, /PHONE NUMBER/);

  const price = answerQuery("How much does Discovery cost?", personalAndOfferChunks);
  assert.match(price.text, /\$400/);
  assert.match(price.text, /\$600/);
  assert.match(price.text, /first 3/);
});

test("Gon knowledge, compose, corpus, and conversation enforce approved facts and chips", () => {
  const knowledge = read("content/gonKnowledge.ts");
  const corpus = read("lib/gonCorpus.ts");
  const compose = read("lib/gonCompose.mjs");
  const matcher = read("lib/gonMatcher.ts");
  const conversation = read("content/conversation.ts");

  for (const fact of [
    "Penny",
    "Pixel",
    "Spock",
    "Orlando, Florida",
    "girlfriend",
    "Filipino",
    "California",
    "2021",
    "Jujutsu Kaisen",
    "Hunter x Hunter",
    "One Punch Man",
    "Code Geass",
    "LA Lakers",
    "49ers",
    "Paper Rex",
    "Valorant",
    "Marvel Rivals",
    "CS:GO",
    "customer experience advisor at a major EV company",
    "minimalist",
    "across decades",
    "Filipino food",
    "born in the Philippines",
    "Hawai'i",
    "belonged there",
  ]) {
    assert.ok(knowledge.includes(fact) || conversation.includes(fact), `missing personal fact: ${fact}`);
    assert.ok(corpus.includes(fact), `corpus missing personal fact: ${fact}`);
  }

  for (const hintId of [
    "personal-food",
    "personal-origin",
    "personal-place",
    "personal-pets",
    "personal-cats",
    "personal-dog",
    "personal-anime",
    "personal-teams",
    "personal-games",
    "location-remote",
    "personal-dayjob",
    "personal-taste",
    "personal-joke",
    "personal-who-is-gon",
    "personal-greeting",
  ]) {
    assert.ok(compose.includes(`"${hintId}"`), `compose missing entity hint for ${hintId}`);
    assert.ok(corpus.includes(`"${hintId}"`), `corpus missing chunk ${hintId}`);
  }
  assert.ok(compose.includes('"spec-demos-overview"'), "compose missing spec-demos entity hint");
  assert.ok(corpus.includes("`${project.slug}-overview`"), "corpus must generate project overview chunks");

  assert.match(matcher, /composeGonAnswer\(text,\s*gonCorpus,\s*contextTopic\)/);
  assert.ok(conversation.includes('"Who is Marco?"'), "missing Who is Marco chip");
  assert.ok(!conversation.includes("lived in the Philippines"), "unapproved Philippines residence claim removed");
  assert.ok(!conversation.includes("rank Hunter x Hunter at the top"), "no #1 anime claim");
  assert.ok(!conversation.includes("best power system in anime"), "no #1 anime claim in notes");
});

test("main stage stays minimal: plain-English hero, price-free Discovery tile, and row copy", () => {
  const stage = read("components/DesktopExperience.tsx");
  assert.ok(!stage.includes("<span>SERRANO SIGNAL</span>"), "header eyebrow drops Serrano Signal");
  assert.ok(stage.includes("ORLANDO, FL") && stage.includes("DIGITAL MARKETING"));
  assert.ok(
    stage.includes("I watch how people actually get work done, find the part that wastes everyone&apos;s time, and build the simpler version. Then I check if it actually worked."),
    "hero subtext updated to plain English",
  );
  assert.ok(stage.includes("Manual whiteboard to shared booking in 30 to 60 seconds."));
  assert.ok(stage.includes("Start with Discovery"));
  assert.ok(stage.includes("Yo, I'm Marco, Filipino kid in Orlando. I design websites, marketing, and AI tools for makers, freelancers, and small shops ready to grow and look legit online. Penny supervises."));
  assert.ok(stage.includes("See how it works"));
  assert.ok(stage.includes("Start a brief"));
  assert.ok(stage.includes("Sample teardown"));

  const offerStart = stage.indexOf('aria-label="Serrano Signal founding offer"');
  assert.ok(offerStart >= 0, "stage offer aside must keep aria-label for analytics");
  const offerEnd = stage.indexOf("</aside>", offerStart);
  const offerTile = stage.slice(offerStart, offerEnd);
  assert.ok(!offerTile.includes("offerCopy.founding"), "stage offer tile must not show founding price");
  assert.ok(!offerTile.includes("offerCopy.discovery"), "stage offer tile must not show discovery price");
  assert.ok(!/\$\d/.test(offerTile), "stage offer tile must be price-free");

  assert.ok(!stage.includes("if we keep going"), "Design/Launch sentence off the stage");
  for (const sub of ["7 live concept demos", "Private app · sample-data demo", "Live app · wage stays on device", "Live app · works offline"]) {
    assert.ok(stage.includes(sub), `stage subtitle missing: ${sub}`);
  }
});

test("Message window stacks below 860px and Notes maximized is single-column ~72ch", () => {
  const css = read("app/globals.css");
  const conv = read("content/conversation.ts");

  assert.match(css, /\.contact-app-inner \{[^}]*width:\s*min\(1120px,\s*100%\)/s);
  assert.match(css, /@container \(min-width:\s*860px\)\s*\{\s*\.contact-app-inner/);
  assert.ok(!/@container \(min-width:\s*720px\)\s*\{[^}]*\.contact-app/s.test(css), "contact-app must not split at 720px");
  assert.ok(!/\.note-body\s*\{\s*columns:\s*2/.test(css), "Notes maximized must not use 2-column note-body");
  assert.match(css, /\.note-paper-inner\s*\{[^}]*width:\s*min\(72ch,\s*100%\)/s);

  const introMatch = conv.match(/contactIntro:\s*`([^`]+)`/);
  assert.ok(introMatch, "missing contactIntro");
  assert.ok(!/\$\d/.test(introMatch[1]) && !introMatch[1].includes("priceLabel"), "contactIntro must be price-free");
  assert.match(introMatch[1], /offer\.email/);
  assert.match(introMatch[1], /not Gon/i);
});

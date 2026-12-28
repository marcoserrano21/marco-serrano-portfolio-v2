import assert from "node:assert/strict";
import test from "node:test";
import { normalizeChoiceLabel, pickComposerChips, pickTurnChoices } from "../lib/gonSuggestions.mjs";

const startDesktopChoices = [
  { label: "Tell me the whiteboard story", next: "demo-drive-hub" },
  { label: "Show me the work", next: "work" },
  { label: "Who is Marco?", next: "personal" },
];
const startDesktopFollowUps = [
  { label: "Concept demos", next: "spec-demos" },
  { label: "Okay, what does it cost?", next: "services" },
];

test("6-turn simulated conversation rotates at least 4 distinct sets with zero consecutive repeats", () => {
  const sequence = [
    { nodeId: "start", topic: "start", baseChoices: startDesktopChoices, baseFollowUps: startDesktopFollowUps },
    { nodeId: "personal", topic: "personal", baseChoices: [] },
    { nodeId: undefined, topic: "pets", baseChoices: [] },
    { nodeId: undefined, topic: "girlfriend", baseChoices: [] },
    { nodeId: "work", topic: "work", baseChoices: [{ label: "Demo Drive Hub", next: "demo-drive-hub" }, { label: "Concept demos", next: "spec-demos" }] },
    { nodeId: "demo-drive-hub", topic: "demo-drive-hub", baseChoices: [] },
    { nodeId: "services", topic: "services", baseChoices: [] },
  ];

  for (const mobile of [false, true]) {
    let previousChoiceSetKey = "";
    let previousChipSetKey = "";
    const visited = [];
    const seenChoiceSets = new Set();
    const seenChipSets = new Set();

    sequence.forEach((step, turnIndex) => {
      if (step.nodeId) visited.push(step.nodeId);
      if (step.topic && !visited.includes(step.topic)) visited.push(step.topic);

      const result = pickTurnChoices({
        nodeId: step.nodeId,
        topic: step.topic,
        baseChoices: step.baseChoices,
        baseFollowUps: step.baseFollowUps,
        visitedNodes: visited,
        previousChoiceSetKey,
        turnIndex,
        mobile,
      });

      assert.ok(result.choices.length >= 3, `turn ${turnIndex} needs >= 3 choices`);
      if (turnIndex > 0) {
        assert.notEqual(
          result.setKey,
          previousChoiceSetKey,
          `consecutive turns must not repeat choice set (mobile=${mobile}, turn=${turnIndex})`,
        );
      }

      // No "My problem" / "More work" loop pair anywhere.
      const labels = result.choices.map((c) => c.label);
      assert.ok(
        !(labels.includes("My problem") || labels.includes("More work")),
        `loop label found on turn ${turnIndex}: ${labels.join(", ")}`,
      );

      // Girlfriend turn must not push pricing/contact in slot 0.
      if (step.topic === "girlfriend") {
        assert.notEqual(result.choices[0].next, "services");
        assert.notEqual(result.choices[0].next, "contact");
      }

      previousChoiceSetKey = result.setKey;
      seenChoiceSets.add(result.setKey);

      if (!mobile) {
        const chipsResult = pickComposerChips({
          activeChoices: result.choices,
          activeFollowUps: result.followUps,
          visitedNodes: visited,
          currentNodeId: step.nodeId,
          currentTopic: step.topic,
          previousChipSetKey,
          turnIndex,
          maxChips: 3,
        });
        assert.ok(chipsResult.chips.length <= 3, `desktop composer chips capped at 3 on turn ${turnIndex}`);
        assert.ok(chipsResult.chips.length >= 1, `desktop composer chips non-empty on turn ${turnIndex}`);

        const activeItems = [...result.choices, ...(result.followUps ?? [])];
        const activeTargets = new Set(activeItems.map((c) => c.next));
        const activeLabels = new Set(activeItems.map((c) => normalizeChoiceLabel(c.label)));

        for (const chip of chipsResult.chips) {
          assert.ok(
            !activeTargets.has(chip.next),
            `chip target "${chip.next}" duplicates active choice on turn ${turnIndex}`,
          );
          assert.ok(
            !activeLabels.has(normalizeChoiceLabel(chip.label)),
            `chip label "${chip.label}" duplicates active choice on turn ${turnIndex}`,
          );
        }

        if (turnIndex > 0) {
          assert.notEqual(
            chipsResult.setKey,
            previousChipSetKey,
            `consecutive desktop turns should rotate composer chips (turn=${turnIndex})`,
          );
        }
        previousChipSetKey = chipsResult.setKey;
        seenChipSets.add(chipsResult.setKey);
      }
    });

    assert.ok(
      seenChoiceSets.size >= 4,
      `expected >= 4 distinct choice sets across simulated conversation (mobile=${mobile}), got ${seenChoiceSets.size}`,
    );
    if (!mobile) {
      assert.ok(
        seenChipSets.size >= 4,
        `expected >= 4 distinct composer chip sets, got ${seenChipSets.size}`,
      );
    }
  }
});

test("project turns rotate peer projects and never repeat My problem / More work", () => {
  const first = pickTurnChoices({ nodeId: "demo-drive-hub", topic: "demo-drive-hub", turnIndex: 1, mobile: true });
  const second = pickTurnChoices({
    nodeId: "spec-demos",
    topic: "spec-demos",
    visitedNodes: ["demo-drive-hub"],
    previousChoiceSetKey: first.setKey,
    turnIndex: 2,
    mobile: true,
  });
  assert.notEqual(first.setKey, second.setKey);
  assert.ok(!first.choices.some((c) => c.label === "My problem" || c.label === "More work"));
  assert.ok(!second.choices.some((c) => c.label === "My problem" || c.label === "More work"));
});

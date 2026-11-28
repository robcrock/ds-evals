import assert from "node:assert/strict";
import test from "node:test";
import { componentVerdict, notesFromWording, rollupWording, scoreSummary, wordingFromLegacy, wordingOf } from "./wording.ts";

test("a legacy pass scores both wording rows", () => {
  assert.deepEqual(wordingFromLegacy("pass", "Specific."), {
    label: "pass",
    accessibility: "pass",
    labelNotes: null,
    accessibilityNotes: null,
  });
});

test("a legacy fail lands on both rows and keeps the note on label", () => {
  const wording = wordingOf({ score: "fail", notes: "The name misses the action." });
  assert.equal(wording.label, "fail");
  assert.equal(wording.accessibility, "fail");
  assert.equal(wording.labelNotes, "The name misses the action.");
  assert.equal(rollupWording(wording), "fail");
});

test("one failing row fails the case and keeps only that note", () => {
  const wording = {
    label: "fail" as const,
    accessibility: "pass" as const,
    labelNotes: "Leads with Save.",
    accessibilityNotes: "Ignored while the row passes.",
  };
  assert.equal(rollupWording(wording), "fail");
  assert.equal(notesFromWording(wording), "Leads with Save.");
  assert.equal(scoreSummary("pass", wording, true), "Failed on label.");
});

test("an unscored row stays out of the rollup", () => {
  const wording = { label: "pass" as const, accessibility: null, labelNotes: null, accessibilityNotes: null };
  assert.equal(rollupWording(wording), null);
  assert.equal(scoreSummary("pass", wording, true), "Accessibility is not scored.");
});

test("no decision is not judged, including a missed component check", () => {
  assert.equal(componentVerdict([{ name: "Component", score: 0 }], false), null);
  assert.equal(scoreSummary(null, wordingFromLegacy(null, null), false), "No label decision.");
});

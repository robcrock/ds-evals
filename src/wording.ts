import type { Score, Verdict, Wording } from "./types.ts";

const EMPTY: Wording = { label: null, accessibility: null, labelNotes: null, accessibilityNotes: null };

export function wordingOf(result: { score: Verdict; notes: string | null; wording?: Wording | null }): Wording {
  const stored = result.wording;
  if (!stored) return wordingFromLegacy(asVerdict(result.score), asNotes(result.notes));
  return {
    label: asVerdict(stored.label),
    accessibility: asVerdict(stored.accessibility),
    labelNotes: asNotes(stored.labelNotes),
    accessibilityNotes: asNotes(stored.accessibilityNotes),
  };
}

export function wordingFromLegacy(score: Verdict, notes: string | null): Wording {
  if (score === "pass") return { ...EMPTY, label: "pass", accessibility: "pass" };
  if (score === "fail") return { ...EMPTY, label: "fail", accessibility: "fail", labelNotes: notes };
  return { ...EMPTY };
}

export function rollupWording(wording: Wording): Verdict {
  if (wording.label === "fail" || wording.accessibility === "fail") return "fail";
  if (wording.label === "pass" && wording.accessibility === "pass") return "pass";
  return null;
}

export function notesFromWording(wording: Wording): string | null {
  const parts = [
    wording.label === "fail" ? wording.labelNotes : null,
    wording.accessibility === "fail" ? wording.accessibilityNotes : null,
  ].filter((note): note is string => note !== null && note.length > 0);
  return parts.length > 0 ? parts.join("\n\n") : null;
}

export function componentVerdict(scores: Pick<Score, "name" | "score">[], judged: boolean): Verdict {
  if (!judged) return null;
  const found = scores.find((score) => score.name === "Component");
  if (!found) return null;
  return found.score === 1 ? "pass" : "fail";
}

export function scoreSummary(component: Verdict, wording: Wording, judged: boolean): string {
  if (!judged) return "No label decision.";
  const rows = [
    { label: "Component", verdict: component },
    { label: "Label", verdict: wording.label },
    { label: "Accessibility", verdict: wording.accessibility },
  ];
  const failed = rows.filter((row) => row.verdict === "fail").map((row) => row.label.toLowerCase());
  if (failed.length > 0) return `Failed on ${join(failed)}.`;
  const open = rows.filter((row) => row.verdict === null);
  if (open.length === 0) return "Passed.";
  if (open.length === 1) return `${open[0]?.label ?? "A score"} is not scored.`;
  return `${rows.length - open.length} of ${rows.length} scored.`;
}

function join(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function asVerdict(value: unknown): Verdict {
  if (value === "pass" || value === "fail") return value;
  return null;
}

function asNotes(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

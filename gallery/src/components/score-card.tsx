import { useEffect, useId, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import type { Verdict, Wording } from "../../../src/types.ts";
import { componentVerdict, scoreSummary, wordingOf } from "../../../src/wording.ts";
import { saveHumanScore, type ScoredResult } from "../api.ts";
import { checkDetail } from "../case-log.ts";
import { DecisionPreview } from "./decision-preview.tsx";

const switchHit = "after:-inset-y-3.5";
const switchLocked = `${switchHit} data-disabled:opacity-100`;

export function ScoreCard({
  file,
  result,
  readOnly,
  onSaved,
}: {
  file: string;
  result: ScoredResult;
  readOnly: boolean;
  onSaved: (result: ScoredResult) => void;
}) {
  const saved = wordingOf(result);
  const [wording, setWording] = useState(saved);
  const [status, setStatus] = useState<string | null>(null);
  const saveSeq = useRef(0);
  const baseId = useId();
  const judged = result.decision !== null;
  const component = componentVerdict(result.scores, judged);
  const componentScore = result.scores.find((score) => score.name === "Component");

  useEffect(() => {
    setWording(wordingOf(result));
    setStatus(null);
  }, [result]);

  async function save(next: Wording) {
    const seq = ++saveSeq.current;
    setWording(next);
    setStatus(null);
    if (readOnly) return;
    try {
      const updated = await saveHumanScore(file, result.testCaseId, next);
      if (seq !== saveSeq.current) return;
      onSaved({ ...result, ...updated });
    } catch (error) {
      if (seq !== saveSeq.current) return;
      setWording(wordingOf(result));
      setStatus(error instanceof Error ? error.message : String(error));
    }
  }

  function setVerdict(axis: "label" | "accessibility", verdict: Verdict) {
    if (readOnly || wording[axis] === verdict) return;
    void save({ ...wording, [axis]: verdict });
  }

  function commitNote(axis: "labelNotes" | "accessibilityNotes", value: string) {
    if (readOnly) return;
    const next = { ...wording, [axis]: value };
    if (sameWording(next, saved)) return;
    void save(next);
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-muted-foreground max-w-[65ch] text-sm leading-relaxed text-pretty">
        Component is checked by code. You score label and accessibility on every case that has a decision.
      </p>
      {!judged ? <SchemaGate result={result} /> : null}
      <p className="min-h-6 text-sm font-medium" aria-live="polite">
        {scoreSummary(component, wording, judged)}
      </p>
      {result.decision ? (
        <div className="text-foreground min-w-0 [&_a]:max-w-full [&_a]:whitespace-normal! [&_button]:max-w-full [&_button]:whitespace-normal!">
          <DecisionPreview decision={result.decision} />
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">There is no control to render.</p>
      )}
      <ol className="flex flex-col">
        <ScoreRow
          title="Component"
          actual={actual(result, "component")}
          verdict={component}
          judged={judged}
          showSwitch={judged && component !== null}
          locked
          readOnly={readOnly}
          baseId={`${baseId}-component`}
          detail={judged && componentScore ? `Checked by code. ${checkDetail(componentScore)}` : undefined}
        />
        <ScoreRow
          title="Label"
          actual={actual(result, "label")}
          verdict={wording.label}
          judged={judged}
          showSwitch={judged}
          locked={false}
          readOnly={readOnly}
          baseId={`${baseId}-label`}
          note={wording.labelNotes ?? ""}
          onVerdict={(verdict) => setVerdict("label", verdict)}
          onNote={(value) => setWording((current) => ({ ...current, labelNotes: value }))}
          onCommit={(value) => commitNote("labelNotes", value)}
        />
        <ScoreRow
          title="Accessibility"
          actual={actual(result, "accessibility")}
          verdict={wording.accessibility}
          judged={judged}
          showSwitch={judged}
          locked={false}
          readOnly={readOnly}
          baseId={`${baseId}-accessibility`}
          note={wording.accessibilityNotes ?? ""}
          onVerdict={(verdict) => setVerdict("accessibility", verdict)}
          onNote={(value) => setWording((current) => ({ ...current, accessibilityNotes: value }))}
          onCommit={(value) => commitNote("accessibilityNotes", value)}
        />
      </ol>
      <p className="text-destructive min-h-4 text-sm" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

function ScoreRow({
  title,
  actual,
  verdict,
  judged,
  showSwitch,
  locked,
  readOnly,
  baseId,
  detail,
  note,
  onVerdict,
  onNote,
  onCommit,
}: {
  title: string;
  actual: string;
  verdict: Verdict;
  judged: boolean;
  showSwitch: boolean;
  locked: boolean;
  readOnly: boolean;
  baseId: string;
  detail?: string;
  note?: string;
  onVerdict?: (verdict: Verdict) => void;
  onNote?: (value: string) => void;
  onCommit?: (value: string) => void;
}) {
  const nameId = `${baseId}-name`;
  const stateId = `${baseId}-state`;
  const detailId = `${baseId}-detail`;
  const noteId = `${baseId}-note`;
  const passed = verdict === "pass";
  const word = !judged ? "Not judged" : verdict === "fail" ? "Failed" : verdict === "pass" ? "Passed" : "Not scored";
  const disabled = locked || readOnly;

  return (
    <li className="score-rule flex flex-col gap-3 py-5">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h3 id={nameId} className="text-sm font-medium">
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <span id={stateId} className={`text-sm font-medium ${judged && verdict === "fail" ? "text-destructive" : ""}`}>
            {word}
          </span>
          {showSwitch ? (
            <Switch
              checked={passed}
              disabled={disabled}
              onCheckedChange={(next) => onVerdict?.(next ? "pass" : "fail")}
              aria-labelledby={`${nameId} ${stateId}`}
              aria-describedby={detail ? detailId : undefined}
              className={disabled ? switchLocked : switchHit}
            />
          ) : null}
        </div>
      </div>
      <p className="max-w-[65ch] text-sm leading-relaxed break-words text-pretty">{actual}</p>
      {detail ? (
        <p id={detailId} className="text-muted-foreground text-sm leading-relaxed">
          {detail}
        </p>
      ) : null}
      {judged && verdict === "fail" && onNote && onCommit ? (
        <label htmlFor={noteId} className="flex flex-col gap-2">
          <span className="text-sm font-medium">Why it failed</span>
          <textarea
            id={noteId}
            name={noteId}
            autoComplete="off"
            value={note ?? ""}
            disabled={readOnly}
            onChange={(event) => onNote(event.target.value)}
            onBlur={(event) => onCommit(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                onCommit(event.currentTarget.value);
              }
            }}
            className="bg-background min-h-24 w-full min-w-0 rounded-md border px-3 py-2 text-base leading-relaxed shadow-xs transition-[color,background-color,box-shadow] duration-150 ease-out pointer-fine:text-sm disabled:opacity-50"
          />
        </label>
      ) : null}
    </li>
  );
}

function SchemaGate({ result }: { result: ScoredResult }) {
  return (
    <div className="border-destructive/40 flex flex-col gap-3 rounded-lg border p-4">
      <p className="text-destructive text-sm font-medium">{result.error ?? "No label decision."}</p>
      <p className="text-muted-foreground max-w-[65ch] text-sm leading-relaxed text-pretty">
        Component, label, and accessibility stay on the card. They are not judged until there is a decision.
      </p>
      {result.response ? <p className="max-w-[65ch] text-sm leading-relaxed text-pretty">{result.response}</p> : null}
    </div>
  );
}

function actual(result: ScoredResult, axis: "component" | "label" | "accessibility"): string {
  const decision = result.decision;
  if (!decision) return "No decision";
  if (axis === "component") return decision.component;
  if (axis === "label") return decision.visibleText ?? "No visible text";
  return decision.accessibleName;
}

function sameWording(left: Wording, right: Wording): boolean {
  return (
    left.label === right.label &&
    left.accessibility === right.accessibility &&
    trim(left.labelNotes) === trim(right.labelNotes) &&
    trim(left.accessibilityNotes) === trim(right.accessibilityNotes)
  );
}

function trim(value: string | null): string {
  return (value ?? "").trim();
}

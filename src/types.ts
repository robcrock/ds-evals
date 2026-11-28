export const COMPONENTS = ["Button", "Link"] as const;
export type ComponentName = (typeof COMPONENTS)[number];

export const DIFFICULTIES = ["simple", "medium", "hard", "edge"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const CATEGORIES = ["action-or-navigation", "visible-text", "accessible-name", "constraint"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface LabelDecision {
  component: ComponentName;
  visibleText: string | null;
  accessibleName: string;
}

export interface TestCase {
  id: string;
  input: string;
  expectedCharacteristics: string[];
  expectedComponent?: ComponentName;
  difficulty: Difficulty;
  category: Category;
}

export interface Score {
  name: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export type Verdict = "pass" | "fail" | null;

/** Label and accessibility, scored by a person. Component stays an automatic check. */
export interface Wording {
  label: Verdict;
  accessibility: Verdict;
  labelNotes: string | null;
  accessibilityNotes: string | null;
}

export interface EvalResult {
  testCaseId: string;
  input: string;
  expectedCharacteristics: string[];
  difficulty: Difficulty;
  category: Category;
  response: string;
  decision: LabelDecision | null;
  modelId: string;
  durationMs: number;
  error?: string;
  /**
   * Rollup of label and accessibility. Pass when both pass, fail when either fails,
   * null until one of those is true.
   */
  score: Verdict;
  notes: string | null;
  /** Absent on older results. Derive it from `score` and `notes` until the next save. */
  wording?: Wording;
}

export interface ScoredResult extends EvalResult {
  scores: Score[];
}

export interface AgentCompletion {
  response: string;
  modelId: string;
  error?: string;
}

export interface Agent {
  complete(prompt: string): Promise<AgentCompletion>;
}

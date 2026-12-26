/** Data shapes shared by the browser demo store and the Supabase live store. */

export type LedgerType = 'lesson_pass' | 'project_unlock';

export interface LedgerEntry {
  id: string;
  amount: number;
  type: LedgerType;
  lessonId: string | null;
  createdAt: string;
}

export interface ProgressRecord {
  lessonId: string;
  score: number;
  total: number;
  passedAt: string;
}

/** The browser demo store. The balance is never stored: it is always the sum of the ledger entries. */
export interface DemoState {
  displayName: string;
  progress: ProgressRecord[];
  ledger: LedgerEntry[];
  projectSteps: number[];
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

export interface QuizResult {
  passed: boolean;
  correct: number;
  total: number;
  answers: number[];
}

export interface SubmitOutcome extends ActionResult {
  result?: QuizResult;
  creditsAwarded: number;
  alreadyPassed: boolean;
}

export const emptyOutcome = (message: string): SubmitOutcome => ({
  ok: false,
  message,
  creditsAwarded: 0,
  alreadyPassed: false
});

import { CREDITS_PER_LESSON, PROJECT_COST, getLesson } from '@/lib/curriculum';
import type { ActionResult, DemoState, LedgerEntry, ProgressRecord, QuizResult, SubmitOutcome } from './types';

export const DEMO_STORAGE_KEY = 'skillloop-learn-demo-v1';
export const DEMO_FLAG_KEY = 'skillloop-explore';

export interface DemoOutcome {
  state: DemoState;
  outcome: SubmitOutcome;
}

export function createDemoState(): DemoState {
  return { displayName: 'Demo student', progress: [], ledger: [], projectSteps: [] };
}

/** Checks a value loaded from localStorage before the app trusts it. */
export function isDemoState(value: unknown): value is DemoState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<DemoState>;
  return (
    typeof candidate.displayName === 'string' &&
    Array.isArray(candidate.progress) &&
    Array.isArray(candidate.ledger) &&
    Array.isArray(candidate.projectSteps) &&
    candidate.progress.every(item => item && typeof item.lessonId === 'string') &&
    candidate.ledger.every(
      item =>
        item &&
        typeof item === 'object' &&
        typeof (item as LedgerEntry).amount === 'number' &&
        ((item as LedgerEntry).type === 'lesson_pass' || (item as LedgerEntry).type === 'project_unlock')
    )
  );
}

/** The balance is always the sum of the ledger, never a stored number. */
export function getBalance(ledger: LedgerEntry[]): number {
  return ledger.reduce((sum, entry) => sum + entry.amount, 0);
}

export function passedLessonIds(progress: ProgressRecord[]): Set<string> {
  return new Set(progress.map(record => record.lessonId));
}

export function projectUnlocked(ledger: LedgerEntry[]): boolean {
  return ledger.some(entry => entry.type === 'project_unlock');
}

/** Grade a quiz: the pass rule is all questions correct. */
export function gradeQuiz(lessonId: string, answers: number[]): QuizResult {
  const lesson = getLesson(lessonId);
  if (!lesson) return { passed: false, correct: 0, total: 0, answers };
  const total = lesson.quiz.length;
  let correct = 0;
  lesson.quiz.forEach((question, index) => {
    if (answers[index] === question.answer) correct += 1;
  });
  return { passed: total > 0 && correct === total, correct, total, answers };
}

function nextDemoId(ledger: LedgerEntry[]): string {
  return `demo-${String(ledger.length + 1).padStart(4, '0')}`;
}

/** Submit quiz answers in demo mode. A first pass adds 30 credits once; a repeat pass adds nothing. */
export function submitLessonDemo(state: DemoState, lessonId: string, answers: number[], now: string): DemoOutcome {
  const lesson = getLesson(lessonId);
  if (!lesson) {
    return { state, outcome: { ok: false, message: 'That lesson does not exist.', creditsAwarded: 0, alreadyPassed: false } };
  }
  const result = gradeQuiz(lessonId, answers);
  if (!result.passed) {
    return {
      state,
      outcome: {
        ok: true,
        message: `You got ${result.correct} of ${result.total} correct. Check the explanations and try again.`,
        result,
        creditsAwarded: 0,
        alreadyPassed: false
      }
    };
  }
  const alreadyPassed = state.progress.some(record => record.lessonId === lessonId);
  if (alreadyPassed) {
    return {
      state,
      outcome: {
        ok: true,
        message: 'Lesson passed. You already earned the 30 credits for this lesson.',
        result,
        creditsAwarded: 0,
        alreadyPassed: true
      }
    };
  }
  const entry: LedgerEntry = {
    id: nextDemoId(state.ledger),
    amount: CREDITS_PER_LESSON,
    type: 'lesson_pass',
    lessonId,
    createdAt: now
  };
  const next: DemoState = {
    ...state,
    progress: [...state.progress, { lessonId, score: result.correct, total: result.total, passedAt: now }],
    ledger: [...state.ledger, entry]
  };
  return {
    state: next,
    outcome: {
      ok: true,
      message: `Lesson passed. ${CREDITS_PER_LESSON} Skill Credits added.`,
      result,
      creditsAwarded: CREDITS_PER_LESSON,
      alreadyPassed: false
    }
  };
}

/** Unlock the project guide for 60 credits, once. */
export function unlockProjectDemo(state: DemoState, now: string): { state: DemoState; outcome: ActionResult } {
  if (projectUnlocked(state.ledger)) {
    return { state, outcome: { ok: false, message: 'The project guide is already unlocked.' } };
  }
  const balance = getBalance(state.ledger);
  if (balance < PROJECT_COST) {
    return {
      state,
      outcome: {
        ok: false,
        message: `You need ${PROJECT_COST} credits to unlock the guide. You have ${balance}. Pass ${Math.ceil(
          (PROJECT_COST - balance) / CREDITS_PER_LESSON
        )} more lesson(s) to get there.`
      }
    };
  }
  const entry: LedgerEntry = {
    id: nextDemoId(state.ledger),
    amount: -PROJECT_COST,
    type: 'project_unlock',
    lessonId: null,
    createdAt: now
  };
  return {
    state: { ...state, ledger: [...state.ledger, entry] },
    outcome: { ok: true, message: `Project guide unlocked. ${PROJECT_COST} credits spent.` }
  };
}

/** Tick or untick one step of the project guide. Steps are a personal checklist, not credits. */
export function toggleProjectStepDemo(state: DemoState, stepIndex: number): DemoState {
  const has = state.projectSteps.includes(stepIndex);
  return {
    ...state,
    projectSteps: has ? state.projectSteps.filter(step => step !== stepIndex) : [...state.projectSteps, stepIndex].sort((a, b) => a - b)
  };
}

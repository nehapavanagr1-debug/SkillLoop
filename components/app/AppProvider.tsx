'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import {
  DEMO_FLAG_KEY,
  DEMO_STORAGE_KEY,
  createDemoState,
  getBalance,
  isDemoState,
  submitLessonDemo,
  toggleProjectStepDemo,
  unlockProjectDemo
} from '@/lib/app/engine';
import type { ActionResult, DemoState, LedgerEntry, ProgressRecord, SubmitOutcome } from '@/lib/app/types';
import { friendlyError, getSupabaseClient, getSupabaseConfig } from '@/lib/supabase';

export type AppMode = 'loading' | 'demo' | 'live' | 'signed-out';

interface AppValue {
  mode: AppMode;
  configured: boolean;
  displayName: string;
  email: string | null;
  progress: ProgressRecord[];
  ledger: LedgerEntry[];
  projectSteps: number[];
  balance: number;
  projectUnlocked: boolean;
  passedIds: Set<string>;
  enterDemo(): void;
  clearDemoFlag(): void;
  signIn(email: string, password: string): Promise<ActionResult>;
  signUp(email: string, password: string, displayName: string): Promise<ActionResult & { needsConfirm?: boolean }>;
  signOut(): Promise<void>;
  submitLesson(lessonId: string, answers: number[]): Promise<SubmitOutcome>;
  unlockProject(): Promise<ActionResult>;
  toggleProjectStep(step: number): void;
  resetDemo(): void;
}

const AppContext = createContext<AppValue | null>(null);

export function useApp(): AppValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider.');
  return value;
}

function setDemoFlag(value: boolean) {
  try {
    if (value) window.localStorage.setItem(DEMO_FLAG_KEY, '1');
    else window.localStorage.removeItem(DEMO_FLAG_KEY);
  } catch {
    // Storage can be blocked. Explore mode then lasts for this page only.
  }
}

function readDemoFlag(): boolean {
  try {
    return window.localStorage.getItem(DEMO_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

function loadStoredDemo(): DemoState {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isDemoState(parsed)) return parsed;
    }
  } catch {
    // Ignore broken or blocked storage and start fresh.
  }
  return createDemoState();
}

/**
 * Holds the app data for the whole app shell.
 * - Live mode: a signed-in Supabase account. Credits and quiz scores come from the database.
 * - Demo mode: "Explore without signing in". The same rules run in this browser and stay in localStorage.
 */
export default function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode>('loading');
  const [configured, setConfigured] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [projectSteps, setProjectSteps] = useState<number[]>([]);
  const demoRef = useRef<DemoState | null>(null);
  const userIdRef = useRef<string | null>(null);

  const applyDemoState = useCallback((state: DemoState) => {
    demoRef.current = state;
    setDisplayName(state.displayName);
    setProgress(state.progress);
    setLedger(state.ledger);
    setProjectSteps(state.projectSteps);
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be blocked. Explore mode still works in memory.
    }
  }, []);

  const startDemo = useCallback(() => {
    const state = demoRef.current ?? loadStoredDemo();
    applyDemoState(state);
    setMode('demo');
  }, [applyDemoState]);

  const loadLive = useCallback(async (userId: string, userEmail: string | null) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    userIdRef.current = userId;
    const [profileRes, progressRes, ledgerRes, stepsRes] = await Promise.all([
      supabase.from('profiles').select('display_name').eq('id', userId).maybeSingle(),
      supabase.from('lesson_progress').select('lesson_id, score, total, passed_at').order('passed_at', { ascending: true }),
      supabase
        .from('credit_ledger')
        .select('id, amount, entry_type, lesson_id, created_at')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true }),
      supabase.from('project_steps').select('step').order('step', { ascending: true })
    ]);
    const profile = profileRes.data as { display_name?: string } | null;
    setDisplayName(profile?.display_name || (userEmail ? userEmail.split('@')[0] ?? 'Student' : 'Student'));
    setEmail(userEmail);
    setProgress(
      ((progressRes.data ?? []) as { lesson_id: string; score: number | null; total: number | null; passed_at: string }[]).map(
        row => ({ lessonId: row.lesson_id, score: row.score ?? 0, total: row.total ?? 3, passedAt: row.passed_at })
      )
    );
    setLedger(
      (
        (ledgerRes.data ?? []) as {
          id: number | string;
          amount: number;
          entry_type: 'lesson_pass' | 'project_unlock';
          lesson_id: string | null;
          created_at: string;
        }[]
      ).map(row => ({
        id: String(row.id),
        amount: row.amount,
        type: row.entry_type,
        lessonId: row.lesson_id,
        createdAt: row.created_at
      }))
    );
    setProjectSteps(((stepsRes.data ?? []) as { step: number }[]).map(row => row.step));
    setMode('live');
  }, []);

  useEffect(() => {
    let cancelled = false;
    const config = getSupabaseConfig();
    setConfigured(Boolean(config));

    // Links that say "Explore without signing in" carry ?explore=1. Turn demo mode on, then clean the URL.
    let wantsExplore = false;
    try {
      const params = new URLSearchParams(window.location.search);
      wantsExplore = params.get('explore') === '1';
      if (wantsExplore) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
      }
    } catch {
      wantsExplore = false;
    }
    if (wantsExplore) setDemoFlag(true);

    if (!config || readDemoFlag()) {
      startDemo();
      return () => {
        cancelled = true;
      };
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      startDemo();
      return () => {
        cancelled = true;
      };
    }
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        const session = data.session;
        if (!session) {
          setMode('signed-out');
          return;
        }
        await loadLive(session.user.id, session.user.email ?? null);
      } catch {
        if (!cancelled) setMode('signed-out');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadLive, startDemo]);

  const enterDemo = useCallback(() => {
    setDemoFlag(true);
    startDemo();
  }, [startDemo]);

  const clearDemoFlag = useCallback(() => setDemoFlag(false), []);

  const signIn = useCallback(
    async (emailInput: string, password: string): Promise<ActionResult> => {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, message: 'Live accounts are not turned on in this copy. Use Explore mode.' };
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: emailInput.trim(), password });
        if (error) return { ok: false, message: friendlyError(error.message) };
        if (!data.session) return { ok: false, message: 'Sign in did not complete. Try again.' };
        setDemoFlag(false);
        await loadLive(data.session.user.id, data.session.user.email ?? null);
        return { ok: true, message: 'Signed in.' };
      } catch (error) {
        return { ok: false, message: friendlyError(error instanceof Error ? error.message : '') };
      }
    },
    [loadLive]
  );

  const signUp = useCallback(
    async (
      emailInput: string,
      password: string,
      name: string
    ): Promise<ActionResult & { needsConfirm?: boolean }> => {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, message: 'Live accounts are not turned on in this copy. Use Explore mode.' };
      try {
        const cleanName = name.trim() || emailInput.trim().split('@')[0] || 'Student';
        const { data, error } = await supabase.auth.signUp({
          email: emailInput.trim(),
          password,
          options: { data: { display_name: cleanName } }
        });
        if (error) return { ok: false, message: friendlyError(error.message) };
        if (!data.session) {
          return { ok: true, message: 'Check your email to confirm your account, then sign in.', needsConfirm: true };
        }
        setDemoFlag(false);
        await loadLive(data.session.user.id, data.session.user.email ?? null);
        return { ok: true, message: 'Account created. Welcome to SkillLoop.' };
      } catch (error) {
        return { ok: false, message: friendlyError(error instanceof Error ? error.message : '') };
      }
    },
    [loadLive]
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    userIdRef.current = null;
    setEmail(null);
    setDisplayName('');
    setProgress([]);
    setLedger([]);
    setProjectSteps([]);
    setMode('signed-out');
  }, []);

  const submitLesson = useCallback(
    async (lessonId: string, answers: number[]): Promise<SubmitOutcome> => {
      if (mode === 'demo' && demoRef.current) {
        const outcome = submitLessonDemo(demoRef.current, lessonId, answers, new Date().toISOString());
        if (outcome.state !== demoRef.current) applyDemoState(outcome.state);
        return outcome.outcome;
      }
      if (mode === 'live') {
        const supabase = getSupabaseClient();
        if (!supabase) return { ok: false, message: 'Not signed in.', creditsAwarded: 0, alreadyPassed: false };
        try {
          const { data, error } = await supabase.rpc('submit_quiz', { p_lesson_id: lessonId, p_answers: answers });
          if (error) return { ok: false, message: friendlyError(error.message), creditsAwarded: 0, alreadyPassed: false };
          const row = (data ?? {}) as {
            passed?: boolean;
            correct?: number;
            total?: number;
            already_passed?: boolean;
            credits_awarded?: number;
          };
          const passed = Boolean(row.passed);
          const correct = Number(row.correct ?? 0);
          const total = Number(row.total ?? 0);
          if (userIdRef.current) await loadLive(userIdRef.current, email);
          return {
            ok: true,
            message: passed ? 'Quiz checked by the database.' : `You got ${correct} of ${total} correct. Check the explanations and try again.`,
            result: { passed, correct, total, answers },
            creditsAwarded: Number(row.credits_awarded ?? 0),
            alreadyPassed: Boolean(row.already_passed)
          };
        } catch (error) {
          return {
            ok: false,
            message: friendlyError(error instanceof Error ? error.message : ''),
            creditsAwarded: 0,
            alreadyPassed: false
          };
        }
      }
      return { ok: false, message: 'Sign in or start Explore mode first.', creditsAwarded: 0, alreadyPassed: false };
    },
    [applyDemoState, email, loadLive, mode]
  );

  const unlockProject = useCallback(async (): Promise<ActionResult> => {
    if (mode === 'demo' && demoRef.current) {
      const outcome = unlockProjectDemo(demoRef.current, new Date().toISOString());
      if (outcome.state !== demoRef.current) applyDemoState(outcome.state);
      return outcome.outcome;
    }
    if (mode === 'live') {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, message: 'Not signed in.' };
      try {
        const { error } = await supabase.rpc('unlock_project');
        if (error) return { ok: false, message: friendlyError(error.message) };
        if (userIdRef.current) await loadLive(userIdRef.current, email);
        return { ok: true, message: 'Project guide unlocked. 60 credits spent.' };
      } catch (error) {
        return { ok: false, message: friendlyError(error instanceof Error ? error.message : '') };
      }
    }
    return { ok: false, message: 'Sign in or start Explore mode first.' };
  }, [applyDemoState, email, loadLive, mode]);

  const toggleProjectStep = useCallback(
    (step: number) => {
      if (mode === 'demo' && demoRef.current) {
        applyDemoState(toggleProjectStepDemo(demoRef.current, step));
        return;
      }
      if (mode === 'live' && userIdRef.current) {
        const supabase = getSupabaseClient();
        if (!supabase) return;
        const userId = userIdRef.current;
        const has = projectSteps.includes(step);
        setProjectSteps(current => (has ? current.filter(item => item !== step) : [...current, step].sort((a, b) => a - b)));
        const request = has
          ? supabase.from('project_steps').delete().eq('profile_id', userId).eq('step', step)
          : supabase.from('project_steps').insert({ profile_id: userId, step });
        void Promise.resolve(request).then(
          () => undefined,
          () => undefined
        );
      }
    },
    [applyDemoState, mode, projectSteps]
  );

  const resetDemo = useCallback(() => {
    applyDemoState(createDemoState());
  }, [applyDemoState]);

  const value = useMemo<AppValue>(
    () => ({
      mode,
      configured,
      displayName,
      email,
      progress,
      ledger,
      projectSteps,
      balance: getBalance(ledger),
      projectUnlocked: ledger.some(entry => entry.type === 'project_unlock'),
      passedIds: new Set(progress.map(record => record.lessonId)),
      enterDemo,
      clearDemoFlag,
      signIn,
      signUp,
      signOut,
      submitLesson,
      unlockProject,
      toggleProjectStep,
      resetDemo
    }),
    [
      mode,
      configured,
      displayName,
      email,
      progress,
      ledger,
      projectSteps,
      enterDemo,
      clearDemoFlag,
      signIn,
      signUp,
      signOut,
      submitLesson,
      unlockProject,
      toggleProjectStep,
      resetDemo
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

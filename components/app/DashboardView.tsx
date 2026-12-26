'use client';

import Link from 'next/link';
import { CREDITS_PER_LESSON, LESSONS, PROJECT, PROJECT_COST, SKILLS, SKILL_THEME, TOTAL_LESSONS, lessonTitle } from '@/lib/curriculum';
import type { LedgerEntry } from '@/lib/app/types';
import { formatWhen } from '@/lib/app/format';
import { useApp } from './AppProvider';
import { IconArrow, IconBolt, IconBook, IconCheck, IconLock, PILL_PRIMARY, PILL_QUIET, ProgressBar } from './Ui';

function entryTitle(entry: LedgerEntry): string {
  if (entry.type === 'lesson_pass') return `Passed: ${lessonTitle(entry.lessonId ?? '')}`;
  return 'Unlocked the project guide';
}

export default function DashboardView() {
  const { mode, displayName, progress, ledger, balance, projectUnlocked, passedIds } = useApp();
  if (mode !== 'demo' && mode !== 'live') return null;

  const passedCount = passedIds.size;
  const nextLesson = LESSONS.find(lesson => !passedIds.has(lesson.id));
  const nextSkill = nextLesson ? SKILLS.find(skill => skill.id === nextLesson.skillId) : undefined;
  const creditsEarned = progress.length * CREDITS_PER_LESSON;
  const toUnlock = Math.max(PROJECT_COST - balance, 0);
  const recent = [...ledger].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)).slice(0, 4);

  const dayKey = (value: string | Date) => new Date(value).toDateString();
  const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };
  const activeDays = new Set(ledger.map(entry => dayKey(entry.createdAt)));
  let streak = 0;
  for (let n = activeDays.has(daysAgo(0)) ? 0 : 1; activeDays.has(daysAgo(n)); n++) streak++;
  const week = [6, 5, 4, 3, 2, 1, 0].map(daysAgo);

  return (
    <>
      <section className="grid gap-[var(--space-1)] rounded-[28px] bg-primary p-6 text-card-white sm:p-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-end">
        <div className="grid gap-4">
          <p className="m-badge justify-self-start border-card-white/40 text-accent-lilac">Dashboard</p>
          <h1 className="font-pliant text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[0.98] tracking-tight">
            Welcome back, {displayName}.
          </h1>
          <p className="max-w-xl text-base text-card-white/80 sm:text-lg">
            Learn a skill. Earn credits. Build something real for your school or community.
          </p>
          <div className="flex flex-wrap gap-3">
            {nextLesson ? (
              <Link className="m-btn" href={`/lesson/?id=${nextLesson.id}`}>
                <span className="m-btn__label">
                  {passedCount === 0 ? 'Start your first lesson' : `Continue: ${nextLesson.title}`}
                </span>
                <IconArrow className="m-btn__icon" />
              </Link>
            ) : (
              <Link className="m-btn" href="/build/">
                <span className="m-btn__label">Open the project guide</span>
                <IconArrow className="m-btn__icon" />
              </Link>
            )}
            <Link className="m-btn-2" href="/learn/">
              <span className="m-btn__label">All lessons</span>
            </Link>
          </div>
        </div>

        <div className="grid gap-3 rounded-[22px] bg-card-white/10 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-lilac">Available credits</p>
          <p className="flex items-baseline gap-2">
            <span className="font-pliant text-6xl font-extrabold leading-none tracking-tight sm:text-7xl">{balance}</span>
            <span className="text-base font-semibold text-card-white/80">Skill Credits</span>
          </p>
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-card-white/80">
              <span>Project guide</span>
              <span>
                {projectUnlocked ? 'Unlocked' : `${Math.min(balance, PROJECT_COST)} of ${PROJECT_COST} credits`}
              </span>
            </div>
            <ProgressBar
              value={projectUnlocked ? PROJECT_COST : Math.min(balance, PROJECT_COST)}
              max={PROJECT_COST}
              tone={projectUnlocked ? 'bg-accent-green' : 'bg-secondary'}
              label="Credits toward the project guide"
            />
          </div>
          <p className="text-xs text-card-white/70">
            One lesson passed = {CREDITS_PER_LESSON} credits. The project guide costs {PROJECT_COST} credits once.
          </p>
        </div>
      </section>

      <section className="mt-[var(--space-1)] rounded-[28px] bg-card-white p-6" aria-label="Learning streak">
        <p className="text-sm text-neutral">Current streak</p>
        <p className="font-pliant text-5xl font-extrabold">{streak} {streak === 1 ? 'day' : 'days'}</p>
        <div className="mt-4 grid grid-cols-7 gap-2">
          {week.map(day => (
            <div key={day} className="grid justify-items-center gap-1 text-xs text-neutral">
              <span className={`h-9 w-full rounded-xl ${activeDays.has(day) ? 'bg-accent-orange' : 'bg-surface'}`} />
              {day.slice(0, 3)}
              <span className="sr-only">{activeDays.has(day) ? 'active' : 'not active'}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-[var(--space-1)] lg:grid-cols-3">
        <section className="grid content-between gap-5 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="dash-next">
          <div className="grid gap-3">
            <p className="m-badge justify-self-start">Next lesson</p>
            {nextLesson && nextSkill ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral">
                  {nextSkill.name} · Lesson {nextLesson.position} of 3 · {nextLesson.minutes} min
                </p>
                <h2 id="dash-next" className="font-pliant text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold leading-[1.05] tracking-tight">
                  {nextLesson.title}
                </h2>
                <p className="text-sm text-neutral sm:text-base">{nextLesson.summary}</p>
              </>
            ) : (
              <>
                <h2 id="dash-next" className="font-pliant text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold leading-[1.05] tracking-tight">
                  All {TOTAL_LESSONS} lessons passed.
                </h2>
                <p className="text-sm text-neutral sm:text-base">
                  You finished every lesson. Use the project guide to turn your skills into something real.
                </p>
              </>
            )}
          </div>
          {nextLesson ? (
            <Link className={PILL_PRIMARY} href={`/lesson/?id=${nextLesson.id}`}>
              {passedCount === 0 ? 'Start lesson' : 'Continue lesson'}
              <IconArrow />
            </Link>
          ) : (
            <Link className={PILL_PRIMARY} href="/build/">
              Open project guide
              <IconArrow />
            </Link>
          )}
        </section>

        <section className="grid content-between gap-5 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="dash-build">
          <div className="grid gap-3">
            <p className="m-badge justify-self-start">Build</p>
            {projectUnlocked ? (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-accent-green/25 text-[#0f7a36]">
                  <IconCheck className="h-5 w-5" />
                </span>
                <h2 id="dash-build" className="font-pliant text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold leading-[1.05] tracking-tight">
                  Project guide unlocked.
                </h2>
                <p className="text-sm text-neutral sm:text-base">
                  Six steps, project ideas and a starter page. Turn your lessons into a real project for your community.
                </p>
              </>
            ) : (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-surface text-primary">
                  <IconLock className="h-5 w-5" />
                </span>
                <h2 id="dash-build" className="font-pliant text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold leading-[1.05] tracking-tight">
                  {PROJECT_COST} credits unlock the project guide.
                </h2>
                <p className="text-sm text-neutral sm:text-base">
                  {toUnlock > 0
                    ? `Pass ${Math.ceil(toUnlock / CREDITS_PER_LESSON)} more lesson(s) to get there. You have ${balance} of ${PROJECT_COST} credits.`
                    : 'You have enough credits. Unlock the guide on the Build screen.'}
                </p>
              </>
            )}
          </div>
          <Link className={projectUnlocked ? PILL_PRIMARY : PILL_QUIET} href="/build/">
            {projectUnlocked ? 'Open project guide' : 'See the guide'}
            <IconArrow />
          </Link>
        </section>

        <section className="grid content-start gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="dash-skills">
          <div className="flex items-center justify-between gap-3">
            <h2 id="dash-skills" className="font-pliant text-2xl font-extrabold tracking-tight">
              Your skills
            </h2>
            <span className="text-xs font-semibold text-neutral">
              {passedCount} of {TOTAL_LESSONS} lessons
            </span>
          </div>
          <ul className="grid list-none gap-3">
            {SKILLS.map(skill => {
              const done = skill.lessons.filter(lesson => passedIds.has(lesson.id)).length;
              const theme = SKILL_THEME[skill.colour];
              return (
                <li key={skill.id} className="grid gap-2">
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${theme.solid}`} aria-hidden="true" />
                      {skill.name}
                    </span>
                    <span className="text-neutral">{done} / 3</span>
                  </div>
                  <ProgressBar value={done} max={3} tone={theme.solid} label={`${skill.name} lessons passed`} />
                </li>
              );
            })}
          </ul>
          <Link className={`${PILL_QUIET} mt-1 w-full`} href="/learn/">
            <IconBook className="h-4 w-4" />
            Browse all lessons
          </Link>
        </section>
      </div>

      <div className="grid gap-[var(--space-1)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="grid content-start gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="dash-activity">
          <div className="flex items-center justify-between gap-3">
            <h2 id="dash-activity" className="font-pliant text-2xl font-extrabold tracking-tight">
              Recent activity
            </h2>
            <Link className="m-link text-sm font-semibold" href="/wallet/">
              Full history
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-primary/15 p-5 text-sm text-neutral">
              No credits yet. Pass your first lesson and {CREDITS_PER_LESSON} Skill Credits appear here at once.
            </p>
          ) : (
            <ul className="grid list-none gap-2">
              {recent.map(entry => {
                const plus = entry.amount > 0;
                return (
                  <li key={entry.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
                    <div className="grid gap-0.5">
                      <p className="text-sm font-semibold sm:text-base">{entryTitle(entry)}</p>
                      <p className="text-xs text-neutral">{formatWhen(entry.createdAt)}</p>
                    </div>
                    <span
                      className={`font-pliant text-xl font-extrabold leading-none ${
                        plus ? 'text-[#0f7a36]' : 'text-[#b3301a]'
                      }`}
                    >
                      {plus ? `+${entry.amount}` : `−${Math.abs(entry.amount)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="grid content-start gap-4 rounded-[28px] bg-secondary p-6 sm:p-8" aria-labelledby="dash-how">
          <p className="m-badge justify-self-start">How it works</p>
          <h2 id="dash-how" className="font-pliant text-2xl font-extrabold leading-tight tracking-tight">
            Learn. Earn. Build.
          </h2>
          <ol className="grid list-none gap-3 text-sm sm:text-base">
            <li className="flex gap-3">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-primary font-pliant text-xs font-extrabold text-card-white">1</span>
              <span>
                <strong className="font-semibold">Learn</strong> one of three skills: web design, graphic design or basic coding.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-primary font-pliant text-xs font-extrabold text-card-white">2</span>
              <span>
                <strong className="font-semibold">Earn</strong> {CREDITS_PER_LESSON} credits for each lesson you pass. Retakes are free.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-primary font-pliant text-xs font-extrabold text-card-white">3</span>
              <span>
                <strong className="font-semibold">Build</strong> a real project with the guide. It unlocks at {PROJECT_COST} credits.
              </span>
            </li>
          </ol>
          <p className="flex items-center gap-2 text-xs font-semibold text-primary/70">
            <IconBolt className="h-4 w-4" />
            {PROJECT.steps.length} guided steps · starter code · project ideas
          </p>
        </section>
      </div>
    </>
  );
}

'use client';

import { useState } from 'react';
import { CREDITS_PER_LESSON, PROJECT, PROJECT_COST } from '@/lib/curriculum';
import type { ActionResult } from '@/lib/app/types';
import { useApp } from './AppProvider';
import { CodeBlock, IconArrow, IconCheck, IconLock, Notice, PILL_PRIMARY, PILL_QUIET, ProgressBar } from './Ui';

export default function BuildView() {
  const { mode, balance, projectUnlocked, projectSteps, unlockProject, toggleProjectStep } = useApp();
  const [notice, setNotice] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState(false);
  if (mode !== 'demo' && mode !== 'live') return null;

  const canUnlock = balance >= PROJECT_COST;
  const needed = Math.max(PROJECT_COST - balance, 0);
  const lessonsNeeded = Math.ceil(needed / CREDITS_PER_LESSON);
  const doneSteps = projectSteps.length;

  const unlock = async () => {
    setBusy(true);
    const result = await unlockProject();
    setBusy(false);
    setNotice(result);
  };

  return (
    <>
      <header className="grid gap-3 rounded-[28px] bg-card-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <p className="m-badge justify-self-start">Build</p>
          {projectUnlocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-green/25 px-3 py-1 text-xs font-semibold text-[#0f7a36]">
              <IconCheck className="h-3.5 w-3.5" />
              Unlocked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-neutral">
              <IconLock className="h-3.5 w-3.5" />
              Locked · {PROJECT_COST} credits
            </span>
          )}
        </div>
        <h1 className="max-w-4xl font-pliant text-[clamp(2rem,4.3vw,3.4rem)] font-extrabold leading-[1.02] tracking-tight">
          {PROJECT.title}
        </h1>
        <p className="max-w-3xl text-base text-neutral sm:text-lg">{PROJECT.intro}</p>
      </header>

      {!projectUnlocked && (
        <>
          <section className="grid gap-5 rounded-[28px] bg-primary p-6 text-card-white sm:p-8" aria-labelledby="build-lock">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="grid max-w-2xl gap-2">
                <p className="m-badge justify-self-start border-card-white/40 text-accent-lilac">Project guide</p>
                <h2 id="build-lock" className="font-pliant text-[clamp(1.8rem,3vw,2.6rem)] font-extrabold leading-tight tracking-tight">
                  Unlock six guided steps for {PROJECT_COST} credits.
                </h2>
                <p className="text-sm text-card-white/80 sm:text-base">
                  The guide turns your lessons into one real outcome: a page, a poster and a small tool that help your
                  class, club or neighbourhood. You pay once. It stays open.
                </p>
              </div>
              <div className="grid min-w-[220px] gap-2 rounded-[22px] bg-card-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-lilac">Your balance</p>
                <p className="font-pliant text-5xl font-extrabold leading-none tracking-tight">{balance}</p>
                <ProgressBar
                  value={Math.min(balance, PROJECT_COST)}
                  max={PROJECT_COST}
                  tone={canUnlock ? 'bg-accent-green' : 'bg-secondary'}
                  label="Credits toward unlocking the project guide"
                />
                <p className="text-xs text-card-white/75">
                  {canUnlock ? 'Ready to unlock.' : `${needed} more credits needed. Pass ${lessonsNeeded} more lesson(s).`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {canUnlock ? (
                <button type="button" className="m-btn" onClick={unlock} disabled={busy}>
                  <span className="m-btn__label">{busy ? 'Unlocking…' : `Unlock project guide — ${PROJECT_COST} credits`}</span>
                  <IconArrow className="m-btn__icon" />
                </button>
              ) : (
                <a className="m-btn" href="/learn/">
                  <span className="m-btn__label">Earn {needed} more credits in Learn</span>
                  <IconArrow className="m-btn__icon" />
                </a>
              )}
              <span className="text-xs text-card-white/70">
                Credits have no cash value. Unlocking spends {PROJECT_COST} credits from your ledger.
              </span>
            </div>
            {notice && (
              <p
                role="status"
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
                  notice.ok ? 'bg-accent-green text-primary' : 'bg-accent-orange text-primary'
                }`}
              >
                {notice.message}
              </p>
            )}
          </section>

          <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="build-inside">
            <p className="m-badge justify-self-start">Inside the guide</p>
            <h2 id="build-inside" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
              What you get when you unlock.
            </h2>
            <ol className="grid list-none gap-3 md:grid-cols-2">
              {PROJECT.steps.map((step, index) => (
                <li key={step.title} className="flex gap-3 rounded-2xl bg-surface p-4">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-primary font-pliant text-sm font-extrabold text-card-white">
                    {index + 1}
                  </span>
                  <div className="grid gap-1">
                    <p className="font-semibold">{step.title}</p>
                    <p className="text-sm text-neutral">{step.goal}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-sm text-neutral">
              The full guide also includes step-by-step actions, project ideas, a starter page and a publishing checklist.
            </p>
          </section>
        </>
      )}

      {projectUnlocked && (
        <>
          <section className="grid gap-3 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="build-progress">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="grid gap-1">
                <h2 id="build-progress" className="font-pliant text-2xl font-extrabold tracking-tight">
                  Your progress
                </h2>
                <p className="text-sm text-neutral">
                  Tick each step as you finish it. Your ticks are saved to your account or browser.
                </p>
              </div>
              <span className="rounded-full bg-surface px-4 py-2 text-sm font-semibold">
                {doneSteps} of {PROJECT.steps.length} steps done
              </span>
            </div>
            <ProgressBar value={doneSteps} max={PROJECT.steps.length} tone="bg-accent-green" label="Project guide steps done" />
          </section>

          <ol className="grid list-none gap-[var(--space-1)]">
            {PROJECT.steps.map((step, index) => {
              const done = projectSteps.includes(index);
              return (
                <li
                  key={step.title}
                  className={`grid gap-4 rounded-[28px] p-6 sm:p-8 ${done ? 'bg-accent-green/15' : 'bg-card-white'}`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={`Mark step ${index + 1} as ${done ? 'not done' : 'done'}`}
                      onClick={() => toggleProjectStep(index)}
                      className={`mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-full border-2 transition-colors ${
                        done ? 'border-accent-green bg-accent-green text-primary' : 'border-primary bg-card-white text-transparent hover:text-primary/30'
                      }`}
                    >
                      <IconCheck className="h-4 w-4" />
                    </button>
                    <div className="grid gap-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral">Step {index + 1}</p>
                      <h2 className="font-pliant text-[clamp(1.5rem,2.5vw,2.1rem)] font-extrabold leading-tight tracking-tight">
                        {step.title}
                      </h2>
                      <p className="text-sm sm:text-base">{step.goal}</p>
                    </div>
                  </div>
                  <div className="grid gap-4 pl-0 sm:pl-13">
                    <ul className="grid list-none gap-2 text-sm sm:text-base">
                      {step.actions.map(action => (
                        <li key={action} className="flex items-start gap-3">
                          <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" aria-hidden="true" />
                          {action}
                        </li>
                      ))}
                    </ul>
                    <p className="rounded-2xl bg-secondary/25 px-4 py-3 text-sm">
                      <strong className="font-semibold">Tip: </strong>
                      {step.tip}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="build-ideas">
            <p className="m-badge justify-self-start">Project ideas</p>
            <h2 id="build-ideas" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
              Three projects that fit the guide.
            </h2>
            <ul className="grid list-none gap-3 md:grid-cols-3">
              {PROJECT.ideas.map(idea => (
                <li key={idea.title} className="grid content-start gap-2 rounded-2xl bg-surface p-5">
                  <h3 className="font-pliant text-xl font-extrabold tracking-tight">{idea.title}</h3>
                  <p className="text-sm text-neutral">{idea.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="build-starter">
            <p className="m-badge justify-self-start">Starter page</p>
            <h2 id="build-starter" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
              Copy this file to start your page.
            </h2>
            <p className="text-sm text-neutral sm:text-base">
              Save it as index.html, change the text, and publish it with the steps from Web Design lesson 3. Then add your
              small tool from Basic Coding lesson 3.
            </p>
            <CodeBlock code={PROJECT.starterCode} />
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2">
            <p className="text-sm text-neutral">Finished and shared your project? That is a real outcome you can show at school.</p>
            <a className={PILL_QUIET} href="/learn/">
              Back to lessons
            </a>
          </div>
        </>
      )}
    </>
  );
}

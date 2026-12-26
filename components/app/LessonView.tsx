'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { CREDITS_PER_LESSON, LESSONS, getLesson, getLessonSkill, nextLessonAfter } from '@/lib/curriculum';
import type { SubmitOutcome } from '@/lib/app/types';
import { formatWhen } from '@/lib/app/format';
import { useApp } from './AppProvider';
import { CodeBlock, IconArrow, IconCheck, Notice, PILL_PRIMARY, PILL_QUIET } from './Ui';

export default function LessonView() {
  const params = useSearchParams();
  const lessonId = params.get('id') ?? '';
  const lesson = getLesson(lessonId);
  const { mode, progress, submitLesson } = useApp();
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const quizLength = lesson?.quiz.length ?? 0;
  useEffect(() => {
    setAnswers(Array(quizLength).fill(null));
    setOutcome(null);
    setFormError('');
  }, [lessonId, quizLength]);

  if (mode !== 'demo' && mode !== 'live') return null;

  if (!lesson) {
    return (
      <section className="grid justify-items-start gap-4 rounded-[28px] bg-card-white p-6 sm:p-8">
        <p className="m-badge">Lesson not found</p>
        <h1 className="font-pliant text-3xl font-extrabold tracking-tight">This lesson does not exist.</h1>
        <p className="text-neutral">Pick a lesson from the Learn screen.</p>
        <Link className={PILL_PRIMARY} href="/learn/">
          All lessons
          <IconArrow />
        </Link>
      </section>
    );
  }

  const skill = getLessonSkill(lesson);
  const record = progress.find(item => item.lessonId === lesson.id);
  const nextLesson = nextLessonAfter(lesson.id);
  const index = LESSONS.findIndex(item => item.id === lesson.id);
  const previousLesson = index > 0 ? LESSONS[index - 1] : undefined;
  const checked = Boolean(outcome?.result);
  const resultAnswers = outcome?.result?.answers ?? answers;

  const choose = (questionIndex: number, optionIndex: number) => {
    setAnswers(current => current.map((value, i) => (i === questionIndex ? optionIndex : value)));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    if (answers.some(value => value === null)) {
      setFormError(`Choose an answer for all ${lesson.quiz.length} questions first.`);
      return;
    }
    setBusy(true);
    const result = await submitLesson(lesson.id, answers as number[]);
    setBusy(false);
    setOutcome(result);
  };

  const retry = () => {
    setOutcome(null);
    setFormError('');
    setAnswers(Array(lesson.quiz.length).fill(null));
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-[var(--space-1)]">
      <div className="px-2">
        <Link className="m-link text-sm font-semibold" href="/learn/">
          ← All lessons
        </Link>
      </div>

      <header className="grid gap-3 rounded-[28px] bg-card-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          {skill && (
            <span className="m-badge border-primary">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              {skill.name}
            </span>
          )}
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral">
            Lesson {lesson.position} of 3 · {lesson.minutes} min read
          </span>
        </div>
        <h1 className="font-pliant text-[clamp(2rem,4.5vw,3.4rem)] font-extrabold leading-[1.02] tracking-tight">{lesson.title}</h1>
        <p className="max-w-3xl text-base text-neutral sm:text-lg">{lesson.summary}</p>
        <div className="flex flex-wrap items-center gap-2">
          {record ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-green/25 px-3 py-1.5 text-sm font-semibold text-[#0f7a36]">
              <IconCheck className="h-4 w-4" />
              Passed on {formatWhen(record.passedAt)}
            </span>
          ) : (
            <span className="rounded-full bg-secondary/30 px-3 py-1.5 text-sm font-semibold">
              Pass the quiz to earn {CREDITS_PER_LESSON} credits
            </span>
          )}
          <span className="rounded-full bg-surface px-3 py-1.5 text-sm text-neutral">Retakes are free</span>
        </div>
      </header>

      <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="lesson-goals">
        <p className="m-badge justify-self-start">What you will learn</p>
        <h2 id="lesson-goals" className="font-pliant text-2xl font-extrabold tracking-tight">
          By the end, you can:
        </h2>
        <ul className="grid list-none gap-2.5">
          {lesson.goals.map(goal => (
            <li key={goal} className="flex items-start gap-3 text-sm sm:text-base">
              <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-accent-green/25 text-[#0f7a36]">
                <IconCheck className="h-3 w-3" />
              </span>
              {goal}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="lesson-example">
        <p className="m-badge justify-self-start">Example</p>
        <h2 id="lesson-example" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
          {lesson.example.title}
        </h2>
        <p className="text-sm sm:text-base">{lesson.example.intro}</p>
        <ul className="grid list-none gap-2 text-sm sm:text-base">
          {lesson.example.points.map(point => (
            <li key={point} className="flex items-start gap-3">
              <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        {lesson.example.code && <CodeBlock code={lesson.example.code} />}
      </section>

      <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="lesson-mistake">
        <p className="m-badge justify-self-start">Common mistake</p>
        <h2 id="lesson-mistake" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
          {lesson.mistake.title}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid content-start gap-1.5 rounded-2xl bg-accent-orange/15 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#b3301a]">Common mistake</p>
            <p className="text-sm sm:text-base">{lesson.mistake.wrong}</p>
          </div>
          <div className="grid content-start gap-1.5 rounded-2xl bg-accent-green/15 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0f7a36]">Do this instead</p>
            <p className="text-sm sm:text-base">{lesson.mistake.right}</p>
          </div>
        </div>
        <p className="text-sm sm:text-base">
          <strong className="font-semibold">Why it matters: </strong>
          {lesson.mistake.why}
        </p>
      </section>

      <section className="grid gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="lesson-practice">
        <p className="m-badge justify-self-start">Practice</p>
        <h2 id="lesson-practice" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
          {lesson.practice.title}
        </h2>
        <ol className="grid list-none gap-3">
          {lesson.practice.steps.map((step, stepIndex) => (
            <li key={step} className="flex items-start gap-3 text-sm sm:text-base">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-primary font-pliant text-xs font-extrabold text-card-white">
                {stepIndex + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="rounded-2xl bg-secondary/25 p-4 text-sm sm:text-base">
          <strong className="font-semibold">Tip: </strong>
          {lesson.practice.tip}
        </p>
      </section>

      <section className="grid gap-5 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="lesson-quiz">
        <div className="grid gap-2">
          <p className="m-badge justify-self-start">Quiz</p>
          <h2 id="lesson-quiz" className="font-pliant text-[clamp(1.6rem,2.6vw,2.2rem)] font-extrabold leading-tight tracking-tight">
            Check what you learned.
          </h2>
          <p className="text-sm text-neutral sm:text-base">
            Answer all {lesson.quiz.length} questions correctly to pass. A first pass adds {CREDITS_PER_LESSON} Skill Credits.
            You can try again as often as you like.
          </p>
        </div>

        <form className="grid gap-6" onSubmit={submit} noValidate>
          {lesson.quiz.map((question, questionIndex) => {
            const chosen = answers[questionIndex];
            const correctHere = checked && resultAnswers[questionIndex] === question.answer;
            return (
              <fieldset key={question.question} className="grid gap-2.5">
                <legend className="mb-2 text-base font-semibold sm:text-lg">
                  <span className="mr-2 text-neutral">{questionIndex + 1}.</span>
                  {question.question}
                </legend>
                {question.options.map((option, optionIndex) => {
                  const selected = chosen === optionIndex;
                  let tone = 'border-primary/15 bg-surface hover:border-primary/50';
                  if (checked) {
                    if (optionIndex === question.answer) tone = 'border-accent-green bg-accent-green/10';
                    else if (selected) tone = 'border-accent-red/70 bg-accent-red/10';
                    else tone = 'border-primary/10 bg-surface opacity-60';
                  } else if (selected) {
                    tone = 'border-primary bg-secondary/25';
                  }
                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 px-4 py-3 text-sm transition-colors sm:text-base ${tone}`}
                    >
                      <input
                        className="mt-1 h-4 w-4 flex-none"
                        type="radio"
                        name={`question-${questionIndex}`}
                        value={optionIndex}
                        checked={selected}
                        onChange={() => choose(questionIndex, optionIndex)}
                        disabled={busy}
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
                {checked && outcome?.result && (
                  <p
                    className={`rounded-2xl px-4 py-3 text-sm ${
                      correctHere ? 'bg-accent-green/15' : 'bg-accent-orange/15'
                    }`}
                  >
                    <strong className="font-semibold">
                      {correctHere ? 'Correct. ' : `Not quite. The correct answer is "${question.options[question.answer]}". `}
                    </strong>
                    {question.explain}
                  </p>
                )}
              </fieldset>
            );
          })}

          {formError && <Notice ok={false}>{formError}</Notice>}
          {outcome && !outcome.ok && <Notice ok={false}>{outcome.message}</Notice>}

          {outcome?.ok && outcome.result && (
            <div
              className={`grid gap-3 rounded-2xl p-5 ${
                outcome.result.passed ? 'bg-accent-green/20' : 'bg-accent-orange/20'
              }`}
              role="status"
            >
              {outcome.result.passed ? (
                <>
                  <p className="font-pliant text-xl font-extrabold tracking-tight sm:text-2xl">
                    {outcome.creditsAwarded > 0
                      ? `Lesson passed. +${outcome.creditsAwarded} Skill Credits added.`
                      : 'Lesson passed. You already earned the 30 credits for this lesson.'}
                  </p>
                  <p className="text-sm sm:text-base">
                    {nextLesson
                      ? 'Keep the streak going with the next lesson, or review this one any time.'
                      : 'That was the last lesson. Open the project guide and build something real.'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {nextLesson ? (
                      <Link className={PILL_PRIMARY} href={`/lesson/?id=${nextLesson.id}`}>
                        Next: {nextLesson.title}
                        <IconArrow />
                      </Link>
                    ) : (
                      <Link className={PILL_PRIMARY} href="/build/">
                        Open project guide
                        <IconArrow />
                      </Link>
                    )}
                    <Link className={PILL_QUIET} href="/learn/">
                      All lessons
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-pliant text-xl font-extrabold tracking-tight sm:text-2xl">
                    You got {outcome.result.correct} of {outcome.result.total} correct.
                  </p>
                  <p className="text-sm sm:text-base">Read the explanations above, then try again. No credits move until you pass.</p>
                  <div>
                    <button type="button" className={PILL_PRIMARY} onClick={retry}>
                      Try again
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {!checked && (
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="m-btn" disabled={busy}>
                <span className="m-btn__label">{busy ? 'Checking…' : 'Check answers'}</span>
                <IconArrow className="m-btn__icon" />
              </button>
              <span className="text-xs text-neutral">You need all {lesson.quiz.length} correct to pass.</span>
            </div>
          )}
        </form>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2">
        {previousLesson ? (
          <Link className={PILL_QUIET} href={`/lesson/?id=${previousLesson.id}`}>
            ← {previousLesson.title}
          </Link>
        ) : (
          <Link className={PILL_QUIET} href="/learn/">
            ← All lessons
          </Link>
        )}
        {nextLesson && (
          <Link className={PILL_QUIET} href={`/lesson/?id=${nextLesson.id}`}>
            {nextLesson.title} →
          </Link>
        )}
      </div>
    </div>
  );
}

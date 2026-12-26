'use client';

import Link from 'next/link';
import { CREDITS_PER_LESSON, SKILLS, SKILL_THEME, TOTAL_LESSONS } from '@/lib/curriculum';
import { useApp } from './AppProvider';
import { IconArrow, IconCheck, PageHead, PILL_PRIMARY, PILL_QUIET } from './Ui';

export default function LearnView() {
  const { mode, passedIds } = useApp();
  if (mode !== 'demo' && mode !== 'live') return null;

  const passedCount = passedIds.size;

  return (
    <>
      <PageHead eyebrow="Learn" title="Three skills. Nine lessons. Real outcomes.">
        Short lessons with an example, a common mistake, a practice task and a three-question quiz. Pass a quiz to earn{' '}
        {CREDITS_PER_LESSON} Skill Credits. Every lesson is open. Start anywhere.
      </PageHead>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-full bg-card-white px-6 py-3 text-sm font-semibold">
        <span>
          {passedCount} of {TOTAL_LESSONS} lessons passed
        </span>
        <span className="text-neutral">Each first pass adds {CREDITS_PER_LESSON} credits. Retakes add nothing and cost nothing.</span>
      </div>

      {SKILLS.map(skill => {
        const theme = SKILL_THEME[skill.colour];
        const done = skill.lessons.filter(lesson => passedIds.has(lesson.id)).length;
        return (
          <section key={skill.id} className="grid gap-5 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby={`skill-${skill.id}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="grid max-w-2xl gap-2">
                <p className={`m-badge justify-self-start border-primary ${theme.soft}`}>
                  <span className={`h-2 w-2 rounded-full ${theme.solid}`} aria-hidden="true" />
                  {skill.name}
                </p>
                <h2 id={`skill-${skill.id}`} className="font-pliant text-[clamp(1.7rem,3vw,2.5rem)] font-extrabold leading-[1.03] tracking-tight">
                  {skill.tagline}
                </h2>
                <p className="text-sm text-neutral sm:text-base">{skill.description}</p>
                <p className="text-sm font-semibold">Outcome: {skill.outcome}</p>
              </div>
              <div className="grid gap-1.5 rounded-2xl bg-surface px-4 py-3 text-sm font-semibold">
                <span>
                  {done} of 3 lessons passed
                </span>
                <span className="text-neutral">{done * CREDITS_PER_LESSON} credits earned</span>
              </div>
            </div>

            <ol className="grid list-none gap-3 md:grid-cols-3">
              {skill.lessons.map(lesson => {
                const passed = passedIds.has(lesson.id);
                return (
                  <li key={lesson.id} className="flex flex-col justify-between gap-4 rounded-2xl bg-surface p-5">
                    <div className="grid gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral">
                          Lesson {lesson.position} · {lesson.minutes} min
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            passed ? 'bg-accent-green/25 text-[#0f7a36]' : 'bg-card-white text-neutral'
                          }`}
                        >
                          {passed && <IconCheck className="h-3 w-3" />}
                          {passed ? 'Passed' : `+${CREDITS_PER_LESSON} credits`}
                        </span>
                      </div>
                      <h3 className="font-pliant text-xl font-extrabold leading-tight tracking-tight">{lesson.title}</h3>
                      <p className="text-sm text-neutral">{lesson.summary}</p>
                    </div>
                    <Link className={passed ? PILL_QUIET : PILL_PRIMARY} href={`/lesson/?id=${lesson.id}`}>
                      {passed ? 'Review lesson' : 'Start lesson'}
                      <IconArrow />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </>
  );
}

import type { Metadata } from 'next';
import { Suspense } from 'react';
import LessonView from '@/components/app/LessonView';

export const metadata: Metadata = { title: 'Lesson — SkillLoop' };

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="rounded-[28px] bg-card-white p-6 text-sm text-neutral">
          Loading lesson…
        </p>
      }
    >
      <LessonView />
    </Suspense>
  );
}

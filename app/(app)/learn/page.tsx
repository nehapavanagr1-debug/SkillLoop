import type { Metadata } from 'next';
import LearnView from '@/components/app/LearnView';

export const metadata: Metadata = { title: 'Learn — SkillLoop' };

export default function LearnPage() {
  return <LearnView />;
}

import type { Metadata } from 'next';
import BuildView from '@/components/app/BuildView';

export const metadata: Metadata = { title: 'Build — SkillLoop' };

export default function BuildPage() {
  return <BuildView />;
}

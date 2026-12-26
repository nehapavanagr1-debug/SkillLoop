import type { Metadata } from 'next';
import AuthView from '@/components/app/AuthView';

export const metadata: Metadata = {
  title: 'Sign in — SkillLoop',
  description: 'Sign in or create your SkillLoop account, or explore all nine lessons without signing in.'
};

export default function LoginPage() {
  return <AuthView />;
}

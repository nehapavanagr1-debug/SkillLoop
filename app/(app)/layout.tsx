import type { ReactNode } from 'react';
import AppProvider from '@/components/app/AppProvider';
import AppShell from '@/components/app/AppShell';

/** Every SkillLoop app screen shares this shell: header with credits, tabs and account actions. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}

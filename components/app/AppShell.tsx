'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useApp } from './AppProvider';
import { IconBolt, IconLock } from './Ui';

const TABS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/learn', label: 'Learn' },
  { href: '/build', label: 'Build' },
  { href: '/wallet', label: 'Wallet' }
];

function isActive(path: string, href: string): boolean {
  if (path === href || path.startsWith(`${href}/`)) return true;
  if (href === '/learn' && path === '/lesson') return true;
  return false;
}

/** Header with credits, tabs and account actions; gate card when live mode has no session. */
export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const path = (pathname ?? '/').replace(/\/+$/, '') || '/';
  const { mode, balance, displayName, email, projectUnlocked, signOut, enterDemo, resetDemo } = useApp();

  return (
    <div className="min-h-screen bg-surface font-host-grotesk text-primary">
      <div className="mx-auto grid max-w-[86rem] gap-3 p-[var(--space-1)]">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[28px] bg-primary px-5 py-4 text-card-white sm:px-7">
          <Link className="flex items-baseline gap-2 no-underline" href="/">
            <span className="font-pliant text-2xl font-extrabold leading-none tracking-tight">skillloop.</span>
            <span className="hidden text-xs font-semibold text-accent-lilac sm:inline">Learn · Earn · Build</span>
          </Link>
          {mode === 'demo' && (
            <span className="rounded-full border border-accent-lilac px-3 py-1 text-xs font-semibold text-accent-lilac">
              Explore mode
            </span>
          )}
          {mode === 'live' && (
            <span className="rounded-full border border-accent-green px-3 py-1 text-xs font-semibold text-accent-green">
              Live account
            </span>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2 sm:gap-3">
            {(mode === 'demo' || mode === 'live') && (
              <Link
                className="flex items-center gap-1.5 rounded-full bg-card-white/10 px-3 py-1.5 text-sm font-semibold text-card-white no-underline transition-colors hover:bg-card-white/20"
                href="/wallet"
                aria-label={`${balance} Skill Credits. Open wallet.`}
              >
                <IconBolt className="h-4 w-4 text-secondary" />
                <span>{balance}</span>
                <span className="text-accent-lilac">credits</span>
              </Link>
            )}
            {mode === 'live' && <span className="hidden text-sm text-accent-lilac sm:inline">{displayName}</span>}
            <Link className="text-sm font-semibold text-card-white no-underline hover:text-secondary" href="/">
              Home
            </Link>
          </div>
        </header>

        {mode === 'loading' && (
          <div className="grid gap-3 rounded-[28px] bg-card-white p-8" aria-busy="true">
            <div className="h-5 w-40 animate-pulse rounded-full bg-surface" />
            <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-surface" />
            <div className="h-28 w-full animate-pulse rounded-2xl bg-surface" />
            <p className="sr-only">Loading your dashboard…</p>
          </div>
        )}

        {mode === 'signed-out' && (
          <section className="grid justify-items-center gap-5 rounded-[28px] bg-card-white p-8 text-center sm:p-14">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-secondary text-primary">
              <IconLock className="h-6 w-6" />
            </span>
            <h1 className="max-w-2xl font-pliant text-[clamp(2rem,4.5vw,3.2rem)] font-extrabold leading-[1.03] tracking-tight">
              Sign in to keep your credits.
            </h1>
            <p className="max-w-xl text-base text-neutral sm:text-lg">
              A live account saves your lesson progress, credits and project guide in the SkillLoop database. You can also
              explore all nine lessons right now without an account.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link className="m-btn" href="/login/">
                <span className="m-btn__label">Sign in or create account</span>
              </Link>
              <button type="button" className="m-btn-2" onClick={enterDemo}>
                <span className="m-btn__label">Explore without signing in</span>
              </button>
            </div>
            <p className="text-xs text-neutral">Credits have no cash value. Explore mode stays in this browser.</p>
          </section>
        )}

        {(mode === 'demo' || mode === 'live') && (
          <>
            <nav aria-label="SkillLoop screens" className="flex gap-1.5 overflow-x-auto rounded-full bg-card-white p-1.5">
              {TABS.map(tab => {
                const active = isActive(path, tab.href);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex flex-none items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold no-underline transition-colors ${
                      active ? 'bg-primary text-card-white' : 'text-primary hover:bg-surface'
                    }`}
                  >
                    {tab.label}
                    {tab.href === '/build' && projectUnlocked && (
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-green" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <main className="grid gap-[var(--space-1)]">{children}</main>

            <footer className="flex flex-wrap items-center justify-between gap-3 px-2 py-2 text-sm text-neutral">
              {mode === 'demo' ? (
                <>
                  <p>Explore mode: your progress stays in this browser. Credits have no cash value.</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link className="font-semibold text-primary" href="/login/">
                      Sign in to save progress
                    </Link>
                    <button type="button" className="m-btn-2 min-h-9 px-4 py-1 text-sm" onClick={resetDemo}>
                      <span className="m-btn__label">Reset demo</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>Signed in as {email ?? displayName}. Credits have no cash value.</p>
                  <button
                    type="button"
                    className="m-btn-2 min-h-9 px-4 py-1 text-sm"
                    onClick={() => {
                      void signOut();
                    }}
                  >
                    <span className="m-btn__label">Sign out</span>
                  </button>
                </>
              )}
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

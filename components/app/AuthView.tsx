'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { CREDITS_PER_LESSON, PROJECT_COST, SKILLS } from '@/lib/curriculum';
import { friendlyError, getSupabaseClient, getSupabaseConfig } from '@/lib/supabase';
import { IconArrow, IconBolt, Notice } from './Ui';

type Tab = 'signin' | 'signup';

interface Status {
  ok: boolean;
  text: string;
}

export default function AuthView() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    setConfigured(Boolean(getSupabaseConfig()));
  }, []);

  const switchTab = (next: Tab) => {
    setTab(next);
    setStatus(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus({
        ok: false,
        text: 'Live accounts are not switched on in this copy yet. Use Explore mode below, or add your Supabase URL and anon key.'
      });
      return;
    }
    if (tab === 'signup' && !name.trim()) {
      setStatus({ ok: false, text: 'Add a display name. Other students will see this name.' });
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setStatus({ ok: false, text: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      setStatus({ ok: false, text: 'Use a password with at least 6 characters.' });
      return;
    }
    setBusy(true);
    try {
      if (tab === 'signin') {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          setStatus({ ok: false, text: friendlyError(error.message) });
          return;
        }
        if (!data.session) {
          setStatus({ ok: false, text: 'Sign in did not complete. Try again.' });
          return;
        }
        try {
          window.localStorage.removeItem('skillloop-explore');
        } catch {
          // Storage can be blocked.
        }
        window.location.assign('/dashboard/');
        return;
      }
      const cleanName = name.trim();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: cleanName } }
      });
      if (error) {
        setStatus({ ok: false, text: friendlyError(error.message) });
        return;
      }
      if (!data.session) {
        setStatus({
          ok: true,
          text: 'Check your email to confirm your account, then sign in. If you already have an account, sign in instead.'
        });
        return;
      }
      try {
        window.localStorage.removeItem('skillloop-explore');
      } catch {
        // Storage can be blocked.
      }
      window.location.assign('/dashboard/');
    } catch (error) {
      setStatus({ ok: false, text: friendlyError(error instanceof Error ? error.message : '') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface p-[var(--space-1)] font-host-grotesk text-primary">
      <div className="mx-auto grid max-w-6xl gap-3 lg:grid-cols-2">
        <section className="grid content-between gap-10 rounded-[28px] bg-primary p-7 text-card-white sm:p-10">
          <div className="grid gap-2">
            <Link className="flex items-baseline gap-2 no-underline" href="/">
              <span className="font-pliant text-2xl font-extrabold leading-none tracking-tight">skillloop.</span>
              <span className="text-xs font-semibold text-accent-lilac">Learn · Earn · Build</span>
            </Link>
            <div className="mt-8 flex gap-2" aria-hidden="true">
              {SKILLS.map(skill => (
                <span
                  key={skill.id}
                  className={`h-2.5 w-10 rounded-full ${
                    skill.colour === 'blue' ? 'bg-accent-blue' : skill.colour === 'amber' ? 'bg-secondary' : 'bg-accent-green'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-5">
            <h1 className="font-pliant text-[clamp(2.4rem,5vw,4.2rem)] font-extrabold leading-[0.98] tracking-tight">
              Learn a skill. Earn credits. Build something real.
            </h1>
            <p className="max-w-lg text-base text-card-white/80 sm:text-lg">
              SkillLoop helps students go from curiosity to a real project for their school or community.
            </p>
            <ol className="grid list-none gap-3 text-sm sm:text-base">
              <li className="flex items-start gap-3">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-secondary font-pliant text-xs font-extrabold text-primary">1</span>
                <span>
                  <strong className="font-semibold">Learn</strong> web design, graphic design or basic coding. Three short lessons each.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-secondary font-pliant text-xs font-extrabold text-primary">2</span>
                <span>
                  <strong className="font-semibold">Earn</strong> {CREDITS_PER_LESSON} Skill Credits every time you pass a lesson quiz.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-secondary font-pliant text-xs font-extrabold text-primary">3</span>
                <span>
                  <strong className="font-semibold">Build</strong> a real project with the guide. It unlocks for {PROJECT_COST} credits.
                </span>
              </li>
            </ol>
          </div>
          <p className="flex items-center gap-2 text-xs text-card-white/60">
            <IconBolt className="h-4 w-4 text-secondary" />
            Credits have no cash value. Made for Cosmo Hacks 2026.
          </p>
        </section>

        <section className="grid content-start gap-6 rounded-[28px] bg-card-white p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full bg-surface p-1.5" role="tablist" aria-label="Sign in or create account">
              {(['signin', 'signup'] as Tab[]).map(item => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  onClick={() => switchTab(item)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    tab === item ? 'bg-primary text-card-white' : 'text-primary hover:bg-card-white'
                  }`}
                >
                  {item === 'signin' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>
            <Link className="m-link text-sm font-semibold" href="/">
              Back to home
            </Link>
          </div>

          <div className="grid gap-1.5">
            <h2 className="font-pliant text-[clamp(1.8rem,3vw,2.5rem)] font-extrabold leading-tight tracking-tight">
              {tab === 'signin' ? 'Welcome back.' : 'Start earning credits.'}
            </h2>
            <p className="text-sm text-neutral sm:text-base">
              {tab === 'signin'
                ? 'Sign in to continue your lessons, credits and project guide.'
                : 'Create a free account. Your progress, quiz scores and credits are saved in the database.'}
            </p>
          </div>

          {configured === false && (
            <Notice ok={false}>
              Live accounts are not switched on in this copy yet. Add your Supabase URL and anon key (see README), or explore
              every lesson now without an account.
            </Notice>
          )}

          <form className="grid gap-4" onSubmit={submit} noValidate>
            {tab === 'signup' && (
              <label className="m-field">
                <span className="m-field__label">Display name</span>
                <input
                  className="m-field__control border-2 border-primary/15 bg-surface"
                  name="name"
                  type="text"
                  autoComplete="nickname"
                  placeholder="Maya"
                  value={name}
                  onChange={event => setName(event.target.value)}
                  required
                />
              </label>
            )}
            <label className="m-field">
              <span className="m-field__label">Email</span>
              <input
                className="m-field__control border-2 border-primary/15 bg-surface"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@school.org"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="m-field">
              <span className="m-field__label">Password</span>
              <input
                className="m-field__control border-2 border-primary/15 bg-surface"
                name="password"
                type="password"
                autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
                minLength={6}
              />
            </label>

            {status && <Notice ok={status.ok}>{status.text}</Notice>}

            <button type="submit" className="m-btn w-full" disabled={busy}>
              <span className="m-btn__label">
                {busy ? 'Please wait…' : tab === 'signin' ? 'Sign in' : 'Create my free account'}
              </span>
              <IconArrow className="m-btn__icon" />
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-neutral">
            <span className="h-px flex-1 bg-primary/15" aria-hidden="true" />
            or
            <span className="h-px flex-1 bg-primary/15" aria-hidden="true" />
          </div>

          <div className="grid gap-2">
            <Link className="m-btn-3 w-full" href="/dashboard/?explore=1">
              <span className="m-btn__label">Explore without signing in</span>
              <IconArrow className="m-btn__icon" />
            </Link>
            <p className="text-center text-xs text-neutral">
              Try all nine lessons, earn credits and preview the project guide. Explore mode keeps your progress in this
              browser.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

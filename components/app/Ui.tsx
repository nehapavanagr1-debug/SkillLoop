import type { ReactNode } from 'react';

export function ProgressBar({
  value,
  max,
  tone = 'bg-primary',
  label
}: {
  value: number;
  max: number;
  tone?: string;
  label?: string;
}) {
  const safeMax = Math.max(max, 1);
  const pct = Math.min(100, Math.round((Math.max(value, 0) / safeMax) * 100));
  return (
    <div
      className="h-2.5 w-full overflow-hidden rounded-full bg-primary/10"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
    >
      <div className={`h-full rounded-full transition-[width] duration-500 ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="grid gap-3 rounded-[28px] bg-card-white p-6 sm:p-8">
      <p className="m-badge justify-self-start">{eyebrow}</p>
      <h1 className="max-w-4xl font-pliant text-[clamp(2rem,4.3vw,3.4rem)] font-extrabold leading-[1.02] tracking-tight">{title}</h1>
      {children ? <div className="max-w-3xl text-base text-neutral sm:text-lg">{children}</div> : null}
    </header>
  );
}

export function Notice({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p
      role="status"
      className={`rounded-2xl px-4 py-3 text-sm font-semibold text-primary ${
        ok ? 'bg-accent-green/25' : 'bg-accent-orange/20'
      }`}
    >
      {children}
    </p>
  );
}

export function IconBolt({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" fill="currentColor" />
    </svg>
  );
}

export function IconCheck({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function IconArrow({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

export function IconLock({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function IconBook({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
    </svg>
  );
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-primary p-5 text-left font-mono text-xs leading-relaxed text-card-white sm:text-sm">
      <code>{code}</code>
    </pre>
  );
}

/** Pill button built from Tailwind classes, for use inside cards. */
export const PILL_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-card-white no-underline transition-colors hover:bg-[#2b2b30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40';
export const PILL_QUIET =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary no-underline transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

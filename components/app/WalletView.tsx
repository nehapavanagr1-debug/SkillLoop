'use client';

import Link from 'next/link';
import { CREDITS_PER_LESSON, PROJECT_COST, lessonTitle } from '@/lib/curriculum';
import { formatWhen } from '@/lib/app/format';
import { useApp } from './AppProvider';
import { IconBolt, PageHead, PILL_PRIMARY } from './Ui';

export default function WalletView() {
  const { mode, progress, ledger, balance } = useApp();
  if (mode !== 'demo' && mode !== 'live') return null;

  // Oldest first to calculate the balance after each entry, then show newest first.
  const ordered = [...ledger].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  let running = 0;
  const rows = ordered.map(entry => {
    running += entry.amount;
    return { entry, balance: running };
  });
  rows.reverse();

  const earned = ordered.filter(entry => entry.amount > 0).reduce((sum, entry) => sum + entry.amount, 0);
  const spent = ordered.filter(entry => entry.amount < 0).reduce((sum, entry) => sum + Math.abs(entry.amount), 0);

  return (
    <>
      <PageHead eyebrow="Wallet & History" title="Every credit has a record.">
        Your balance is the sum of your ledger entries. Pass a lesson and the database adds {CREDITS_PER_LESSON} credits.
        Unlock the project guide once and it takes {PROJECT_COST}. Credits have no cash value.
      </PageHead>

      <div className="grid gap-[var(--space-1)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-[var(--space-1)]">
          <section className="grid gap-3 rounded-[28px] bg-primary p-6 text-card-white sm:p-8" aria-label="Credit balance">
            <span className="inline-flex w-max items-center gap-2 rounded-full bg-card-white/10 px-3 py-1 text-xs font-semibold text-accent-lilac">
              <IconBolt className="h-3.5 w-3.5 text-secondary" />
              Skill Credits
            </span>
            <p className="font-pliant text-[clamp(4rem,9vw,6.5rem)] font-extrabold leading-none tracking-tight">{balance}</p>
            <p className="text-sm text-card-white/80">
              Available now. {CREDITS_PER_LESSON} credits per lesson passed, {PROJECT_COST} credits to unlock the project guide.
            </p>
            <p className="text-xs text-card-white/60">Credits cannot be bought, sold or changed into money.</p>
          </section>

          <section aria-label="Credit totals" className="grid grid-cols-3 gap-2 rounded-[28px] bg-card-white p-4 sm:p-5">
            {[
              { label: 'Earned', value: earned },
              { label: 'Spent', value: spent },
              { label: 'Lessons', value: progress.length }
            ].map(item => (
              <div key={item.label} className="grid gap-1 rounded-2xl bg-surface p-3 text-center">
                <span className="font-pliant text-3xl font-extrabold leading-none">{item.value}</span>
                <span className="text-xs font-semibold text-neutral">{item.label}</span>
              </div>
            ))}
          </section>

          <section className="grid gap-2 rounded-[28px] bg-card-white p-6 text-sm sm:p-8" aria-label="Credit rules">
            <h2 className="font-pliant text-xl font-extrabold tracking-tight">Credit rules</h2>
            <ul className="grid list-none gap-2 text-neutral">
              <li>Every lesson pays {CREDITS_PER_LESSON} credits on the first pass only. Retakes add nothing.</li>
              <li>Quiz checks and credit changes run in the database with a signed-in account.</li>
              <li>The ledger is append-only: entries are added, never edited or deleted.</li>
              <li>
                {mode === 'demo'
                  ? 'Explore mode: this ledger stays in this browser and resets when you press Reset demo.'
                  : 'Live account: this ledger is saved to your SkillLoop account.'}
              </li>
            </ul>
          </section>
        </div>

        <section className="grid content-start gap-4 rounded-[28px] bg-card-white p-6 sm:p-8" aria-labelledby="wallet-history">
          <div className="grid gap-1">
            <h2 id="wallet-history" className="font-pliant text-2xl font-extrabold tracking-tight">
              History
            </h2>
            <p className="text-sm text-neutral">Newest first. Each row shows the balance after that entry.</p>
          </div>

          {rows.length === 0 ? (
            <div className="grid justify-items-start gap-4 rounded-2xl border-2 border-dashed border-primary/15 p-6">
              <p className="text-sm text-neutral">
                No ledger entries yet. Pass your first lesson to earn {CREDITS_PER_LESSON} Skill Credits.
              </p>
              <Link className={PILL_PRIMARY} href="/learn/">
                Start a lesson
              </Link>
            </div>
          ) : (
            <ul className="grid list-none gap-2">
              {rows.map(({ entry, balance: after }) => {
                const plus = entry.amount > 0;
                return (
                  <li key={entry.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid h-9 w-9 flex-none place-items-center rounded-full font-pliant text-lg font-extrabold ${
                          plus ? 'bg-accent-green/25 text-[#0f7a36]' : 'bg-accent-orange/20 text-[#b3301a]'
                        }`}
                        aria-hidden="true"
                      >
                        {plus ? '+' : '−'}
                      </span>
                      <div className="grid gap-0.5">
                        <p className="text-sm font-semibold sm:text-base">
                          {entry.type === 'lesson_pass' ? `Passed: ${lessonTitle(entry.lessonId ?? '')}` : 'Unlocked the project guide'}
                        </p>
                        <p className="text-xs text-neutral">{formatWhen(entry.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex-none text-right">
                      <p
                        className={`font-pliant text-2xl font-extrabold leading-none ${
                          plus ? 'text-[#0f7a36]' : 'text-[#b3301a]'
                        }`}
                      >
                        {plus ? `+${entry.amount}` : `−${Math.abs(entry.amount)}`}
                      </p>
                      <p className="mt-1 text-xs text-neutral">Balance after: {after}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

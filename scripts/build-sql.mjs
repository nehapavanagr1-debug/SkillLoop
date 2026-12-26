// Builds supabase/setup.sql from content/curriculum.json so the database seed and the app lessons stay in sync.
// Run with: node scripts/build-sql.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const data = JSON.parse(readFileSync(join(root, 'content', 'curriculum.json'), 'utf8'));

const CREDITS = data.creditsPerLesson;
const COST = data.projectCost;
const STEP_COUNT = data.project.steps.length;
const TAG = '$sl$';

const text = value => `'${String(value).replace(/'/g, "''")}'`;
const jsonb = value => `${TAG}${JSON.stringify(value)}${TAG}::jsonb`;

const skillRows = data.skills
  .map((skill, index) => `  (${text(skill.id)}, ${text(skill.name)}, ${text(skill.colour)}, ${text(skill.tagline)}, ${text(skill.description)}, ${text(skill.outcome)}, ${index + 1})`)
  .join(',\n');

const lessonRows = [];
const keyRows = [];
for (const skill of data.skills) {
  for (const lesson of skill.lessons) {
    const quizPublic = lesson.quiz.map(q => ({ question: q.question, options: q.options }));
    lessonRows.push(
      `  (${text(lesson.id)}, ${text(lesson.skillId)}, ${lesson.position}, ${text(lesson.title)}, ${lesson.minutes}, ${text(lesson.summary)},\n   ${jsonb(lesson.goals)}, ${jsonb(lesson.example)}, ${jsonb(lesson.mistake)}, ${jsonb(lesson.practice)}, ${jsonb(quizPublic)})`
    );
    keyRows.push(
      `  (${text(lesson.id)}, ${jsonb(lesson.quiz.map(q => q.answer))}, ${jsonb(lesson.quiz.map(q => q.explain))})`
    );
  }
}

const sql = `-- SkillLoop database setup for Supabase (PostgreSQL)
-- ---------------------------------------------------------------------------
-- HOW TO USE
-- 1. Open your Supabase project.
-- 2. Open SQL Editor, choose "New query", paste this whole file and press Run.
-- 3. In Authentication > Providers, keep Email on. For instant sign-up during a
--    demo, turn "Confirm email" off; with it on, students confirm by email first.
-- 4. In Authentication > URL Configuration, set the Site URL to your deployed
--    site (for example https://your-app.vercel.app) and add it to Redirect URLs.
--
-- WHAT THIS FILE SETS UP
-- - Tables: profiles, skills, lessons, lesson_keys, lesson_progress, credit_ledger, project_steps.
-- - Row Level Security: students read only their own progress, credits and steps.
-- - Lesson answers live in lesson_keys. Clients cannot read that table.
-- - submit_quiz() grades the quiz in the database and awards ${CREDITS} credits
--   once per lesson, on the first pass only.
-- - unlock_project() spends ${COST} credits once, with a row lock so two clicks cannot double-spend.
-- - The credit ledger is append-only: clients cannot insert, update or delete rows.
--
-- WARNING: running this file again resets app data (progress, credits, steps).
-- The curriculum is re-seeded from content/curriculum.json by scripts/build-sql.mjs.
-- ---------------------------------------------------------------------------

-- 0. Remove earlier versions of these objects (clean re-run)
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.submit_quiz(text, jsonb) cascade;
drop function if exists public.unlock_project() cascade;
drop function if exists public.credit_balance(uuid) cascade;
drop table if exists public.credit_ledger cascade;
drop table if exists public.lesson_progress cascade;
drop table if exists public.project_steps cascade;
drop table if exists public.lesson_keys cascade;
drop table if exists public.lessons cascade;
drop table if exists public.skills cascade;
drop table if exists public.profiles cascade;

-- 1. Tables
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.skills (
  id text primary key,
  name text not null,
  colour text not null,
  tagline text not null,
  description text not null,
  outcome text not null,
  position int not null
);

create table public.lessons (
  id text primary key,
  skill_id text not null references public.skills (id) on delete cascade,
  position int not null,
  title text not null,
  minutes int not null,
  summary text not null,
  goals jsonb not null,
  example jsonb not null,
  mistake jsonb not null,
  practice jsonb not null,
  quiz jsonb not null, -- questions and options only; answers stay in lesson_keys
  unique (skill_id, position)
);

create table public.lesson_keys (
  lesson_id text primary key references public.lessons (id) on delete cascade,
  answers jsonb not null,       -- correct option index per question
  explanations jsonb not null   -- why each answer is right
);

create table public.lesson_progress (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null references public.lessons (id) on delete cascade,
  score int not null,
  total int not null,
  passed_at timestamptz not null default now(),
  primary key (profile_id, lesson_id)
);

create table public.credit_ledger (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  amount int not null check (amount <> 0),
  entry_type text not null check (entry_type in ('lesson_pass', 'project_unlock')),
  lesson_id text references public.lessons (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint credit_ledger_shape check (
    (entry_type = 'lesson_pass' and amount = ${CREDITS} and lesson_id is not null)
    or (entry_type = 'project_unlock' and amount = -${COST} and lesson_id is null)
  )
);

-- A lesson pays credits once per member, and the project guide unlocks once per member.
create unique index credit_ledger_one_pass_per_lesson
  on public.credit_ledger (profile_id, lesson_id)
  where entry_type = 'lesson_pass';
create unique index credit_ledger_one_unlock
  on public.credit_ledger (profile_id)
  where entry_type = 'project_unlock';
create index credit_ledger_profile_time
  on public.credit_ledger (profile_id, created_at, id);

create table public.project_steps (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  step int not null check (step >= 0 and step < ${STEP_COUNT}),
  done_at timestamptz not null default now(),
  primary key (profile_id, step)
);

-- 2. Row Level Security
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_keys enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.project_steps enable row level security;

create policy "profiles: read own row" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: update own row" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "skills: public read" on public.skills
  for select to anon, authenticated using (true);
create policy "lessons: public read" on public.lessons
  for select to anon, authenticated using (true);

-- lesson_keys has RLS on and no policies: no client can read the answers.

create policy "progress: read own rows" on public.lesson_progress
  for select to authenticated using (profile_id = auth.uid());

create policy "ledger: read own rows" on public.credit_ledger
  for select to authenticated using (profile_id = auth.uid());

create policy "steps: read own rows" on public.project_steps
  for select to authenticated using (profile_id = auth.uid());
create policy "steps: add own rows" on public.project_steps
  for insert to authenticated with check (profile_id = auth.uid());
create policy "steps: remove own rows" on public.project_steps
  for delete to authenticated using (profile_id = auth.uid());

-- 3. Grants: clients never write credits or progress directly, never read answers
revoke insert, update, delete, truncate on public.credit_ledger from anon, authenticated;
revoke insert, update, delete, truncate on public.lesson_progress from anon, authenticated;
revoke insert, update, delete, truncate on public.lesson_keys from anon, authenticated;
revoke select on public.lesson_keys from anon, authenticated;
revoke insert, update, delete, truncate on public.skills from anon, authenticated;
revoke insert, update, delete, truncate on public.lessons from anon, authenticated;

-- 4. Helper: the balance is always the sum of the ledger, never a stored number
create or replace function public.credit_balance(p_profile_id uuid)
returns int
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(sum(amount), 0)::int from public.credit_ledger where profile_id = p_profile_id;
$$;

-- 5. New auth user -> profile row with a display name
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(
      coalesce(
        nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
        split_part(coalesce(new.email, 'Student'), '@', 1)
      ),
      40
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Grade a quiz and award credits in one transaction
create or replace function public.submit_quiz(p_lesson_id text, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_keys jsonb;
  v_total int;
  v_correct int := 0;
  v_i int;
  v_passed boolean;
  v_already boolean := false;
  v_awarded int := 0;
  v_inserted int := 0;
  v_balance int := 0;
begin
  if v_uid is null then
    raise exception 'not signed in';
  end if;

  -- Make sure the member has a profile row, even if the account existed before this setup ran.
  insert into public.profiles (id, display_name)
  select u.id,
         left(
           coalesce(
             nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
             split_part(coalesce(u.email, 'Student'), '@', 1)
           ),
           40
         )
  from auth.users u
  where u.id = v_uid
  on conflict (id) do nothing;

  select answers into v_keys from public.lesson_keys where lesson_id = p_lesson_id;
  if v_keys is null then
    raise exception 'unknown lesson';
  end if;

  v_total := jsonb_array_length(v_keys);

  if p_answers is null
     or jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) <> v_total then
    return jsonb_build_object(
      'passed', false,
      'correct', 0,
      'total', v_total,
      'already_passed', false,
      'credits_awarded', 0,
      'balance', public.credit_balance(v_uid)
    );
  end if;

  for v_i in 0 .. v_total - 1 loop
    if (p_answers ->> v_i) is not null
       and (p_answers ->> v_i) ~ '^[0-9]+$'
       and (p_answers ->> v_i)::int = (v_keys ->> v_i)::int then
      v_correct := v_correct + 1;
    end if;
  end loop;

  v_passed := v_correct = v_total;

  if v_passed then
    -- Lock this member's profile row: two clicks or two tabs cannot both award credits.
    perform 1 from public.profiles where id = v_uid for update;

    select exists (
      select 1 from public.lesson_progress
      where profile_id = v_uid and lesson_id = p_lesson_id
    ) into v_already;

    if not v_already then
      insert into public.lesson_progress (profile_id, lesson_id, score, total)
      values (v_uid, p_lesson_id, v_correct, v_total)
      on conflict (profile_id, lesson_id) do nothing;
      get diagnostics v_inserted = row_count;

      if v_inserted > 0 then
        insert into public.credit_ledger (profile_id, amount, entry_type, lesson_id)
        values (v_uid, ${CREDITS}, 'lesson_pass', p_lesson_id);
        v_awarded := ${CREDITS};
      end if;
    end if;
  else
    select exists (
      select 1 from public.lesson_progress
      where profile_id = v_uid and lesson_id = p_lesson_id
    ) into v_already;
  end if;

  v_balance := public.credit_balance(v_uid);

  return jsonb_build_object(
    'passed', v_passed,
    'correct', v_correct,
    'total', v_total,
    'already_passed', v_already,
    'credits_awarded', v_awarded,
    'balance', v_balance
  );
end;
$$;

-- 7. Unlock the project guide for ${COST} credits, once
create or replace function public.unlock_project()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_balance int;
  v_unlocked boolean;
begin
  if v_uid is null then
    raise exception 'not signed in';
  end if;

  -- Serialise unlocks and quiz awards for this member.
  perform 1 from public.profiles where id = v_uid for update;

  select exists (
    select 1 from public.credit_ledger
    where profile_id = v_uid and entry_type = 'project_unlock'
  ) into v_unlocked;

  if v_unlocked then
    raise exception 'already_unlocked';
  end if;

  v_balance := public.credit_balance(v_uid);
  if v_balance < ${COST} then
    raise exception 'not_enough_credits';
  end if;

  insert into public.credit_ledger (profile_id, amount, entry_type)
  values (v_uid, -${COST}, 'project_unlock');

  return jsonb_build_object('unlocked', true, 'balance', v_balance - ${COST});
end;
$$;

-- 8. Function permissions: only signed-in members call the two actions
revoke all on function public.credit_balance(uuid) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.submit_quiz(text, jsonb) from public, anon;
revoke all on function public.unlock_project() from public, anon;
grant execute on function public.submit_quiz(text, jsonb) to authenticated;
grant execute on function public.unlock_project() to authenticated;

-- 9. Seed the curriculum (same content as content/curriculum.json)
insert into public.skills (id, name, colour, tagline, description, outcome, position) values
${skillRows};

insert into public.lessons (id, skill_id, position, title, minutes, summary, goals, example, mistake, practice, quiz) values
${lessonRows.join(',\n')};

insert into public.lesson_keys (lesson_id, answers, explanations) values
${keyRows.join(',\n')};
`;

const outDir = join(root, 'supabase');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'setup.sql'), sql, 'utf8');
console.log(`Wrote supabase/setup.sql (${data.skills.length} skills, ${keyRows.length} lessons, ${sql.length} bytes)`);

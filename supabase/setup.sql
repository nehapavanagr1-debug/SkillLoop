-- SkillLoop database setup for Supabase (PostgreSQL)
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
-- - submit_quiz() grades the quiz in the database and awards 30 credits
--   once per lesson, on the first pass only.
-- - unlock_project() spends 60 credits once, with a row lock so two clicks cannot double-spend.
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
    (entry_type = 'lesson_pass' and amount = 30 and lesson_id is not null)
    or (entry_type = 'project_unlock' and amount = -60 and lesson_id is null)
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
  step int not null check (step >= 0 and step < 6),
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
        values (v_uid, 30, 'lesson_pass', p_lesson_id);
        v_awarded := 30;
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

-- 7. Unlock the project guide for 60 credits, once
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
  if v_balance < 60 then
    raise exception 'not_enough_credits';
  end if;

  insert into public.credit_ledger (profile_id, amount, entry_type)
  values (v_uid, -60, 'project_unlock');

  return jsonb_build_object('unlocked', true, 'balance', v_balance - 60);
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
  ('web-design', 'Web Design', 'blue', 'Turn an idea into a page people can visit.', 'Learn HTML and a simple, readable layout, then publish your first one-page site for a club, class or cause.', 'A live one-page website you published yourself.', 1),
  ('graphic-design', 'Graphic Design', 'amber', 'Make one message impossible to miss.', 'Pick a clear message, choose colour and type that work, and finish a poster people can read in two seconds.', 'A print and social poster with one clear call to action.', 2),
  ('coding', 'Basic Coding', 'green', 'Give instructions a computer can follow.', 'Learn variables, loops and functions, then build a small working tool in one HTML file.', 'A small working tool you can share by link.', 3);

insert into public.lessons (id, skill_id, position, title, minutes, summary, goals, example, mistake, practice, quiz) values
  ('web-design-1', 'web-design', 1, 'Build the page skeleton with HTML', 15, 'Use headings, paragraphs and sections so a page makes sense even before you add colour.',
   $sl$["Name the main parts of a web page.","Write clean HTML with headings, paragraphs and lists.","Check that a page makes sense with no styling at all."]$sl$::jsonb, $sl${"title":"A club page, built from blocks","intro":"Every page is a stack of blocks. HTML gives each block a meaning. Here is the skeleton of a one-page site for a debate club.","points":["header holds the name and a short line about what the club does.","main holds the sections: what we do, when we meet, how to join.","h1 is the page title. Use h2 for each section name, and use only one h1 per page.","footer holds the last updated date and a contact link."],"code":"<header>\n  <h1>Riverside Debate Club</h1>\n  <p>We help students speak clearly and listen well.</p>\n</header>\n<main>\n  <section>\n    <h2>What we do</h2>\n    <p>We meet every Thursday to practise debates on real topics.</p>\n  </section>\n  <section>\n    <h2>How to join</h2>\n    <ul>\n      <li>Come to one meeting as a guest.</li>\n      <li>Bring a topic you care about.</li>\n    </ul>\n  </section>\n</main>"}$sl$::jsonb, $sl${"title":"Using headings for size, not structure","wrong":"Every section title uses h3, because h3 looks smaller.","right":"Every section title uses h2, and CSS makes it the size you want.","why":"Search engines and screen readers read the heading order to understand the page. A page that jumps from h1 to h3 looks fine but breaks that outline. Pick the level by meaning, then style it."}$sl$::jsonb, $sl${"title":"Write your own page skeleton","steps":["Pick a real page you want: a club, a class event, or a skill you can teach.","Open a free online editor or a plain text file saved as index.html.","Write one header, one main with two sections, and one footer.","Do not add colour yet. Read it from top to bottom. Does it make sense? If yes, you are done."],"tip":"Save the file with the name index.html. Web hosts look for that name first."}$sl$::jsonb, $sl$[{"question":"Which element is the main title of a page?","options":["section","h1","header","p"]},{"question":"You want to list three reasons to join a club. Which element fits best?","options":["<p>...</p>","<ul>...</ul>","<h2>...</h2>","<footer>...</footer>"]},{"question":"Why should heading levels follow the page outline?","options":["Larger headings make a page load faster.","Screen readers and search engines use them to understand the page.","A page will not open without them.","Browsers only show h1."]}]$sl$::jsonb),
  ('web-design-2', 'web-design', 2, 'Make a page easy to read', 15, 'Use spacing, type and contrast to guide the eye to what matters first.',
   $sl$["Choose one clear message for the top of the page.","Set readable text sizes, line spacing and line length.","Use contrast so the main button stands out."]$sl$::jsonb, $sl${"title":"One screen, one first step","intro":"A visitor gives a new page about three seconds. A strong layout tells them three things fast: what this is, who it is for, and what to do next.","points":["Start with a clear heading and one short sentence. Cut the rest.","Body text at 16 to 18 pixels with generous line spacing reads well on a phone.","Keep lines short: about 40 to 60 characters wide on a phone.","Make one main button stand out. Give every other link a quieter style.","Use high contrast: dark text on a light background, or white text on a dark one."],"code":".hero { padding: 32px 20px; max-width: 640px; }\n.hero h1 { font-size: 40px; line-height: 1.05; margin: 0 0 12px; }\n.hero p { font-size: 18px; line-height: 1.5; margin: 0 0 20px; }\n.cta {\n  background: #0e0e10;\n  color: #ffffff;\n  padding: 14px 22px;\n  border-radius: 999px;\n  text-decoration: none;\n}"}$sl$::jsonb, $sl${"title":"Making everything big and bold","wrong":"Five colours, three fonts and every line in bold, so nothing stands out.","right":"One heading size, one body size, one accent colour. Use bold only for the first step.","why":"When everything shouts, nothing is heard. Contrast works when it is rare. Give the main button the strongest colour and keep the rest calm."}$sl$::jsonb, $sl${"title":"Make a crowded page readable","steps":["Take the page you made in the last lesson.","Add only three style choices: a readable font size, space between sections, and one dark button.","Open it on a phone, or make the window about 375 pixels wide. Can you still read it without zooming?","Ask a friend to say what the page is about in one sentence."],"tip":"If a friend cannot tell what the page is about in five seconds, cut text from the top. Do not add more colour."}$sl$::jsonb, $sl$[{"question":"What should a visitor understand from the first screen?","options":["Every detail of your project.","What the page is, who it is for, and the next step.","The history of the internet.","Your favourite colour."]},{"question":"You have one main action, such as 'Join the club'. How should its button look?","options":["The same style as every other link.","The strongest colour on the page, with a clear label.","Very small and grey.","Hidden in the footer."]},{"question":"Which text setup is easiest to read on a phone?","options":["Light grey text on a white background.","Dark text on a light background, at about 16 to 18 pixels.","White text on a yellow background.","Text at 9 pixels to fit more words."]}]$sl$::jsonb),
  ('web-design-3', 'web-design', 3, 'Put your page online', 10, 'Publish a one-page site for free, test it on a phone, and share the link.',
   $sl$["Prepare the folder that web hosts expect.","Publish with a free static host.","Test the live link before you share it."]$sl$::jsonb, $sl${"title":"From folder to link in 10 minutes","intro":"Static hosts serve your files exactly as you wrote them. A one-page site needs no server code. Common free options: GitHub Pages, Netlify Drop and Cloudflare Pages.","points":["Your folder needs one file called index.html. Put images in a folder named images.","Netlify Drop: open app.netlify.com/drop and drag your folder into the page. You get a link in seconds.","GitHub Pages: put index.html in a repository, then open Settings, then Pages, and choose the main branch.","Always open the link on a phone before you share it. Tap the button yourself."],"code":"your-project/\n  index.html\n  images/\n    club-photo.jpg"}$sl$::jsonb, $sl${"title":"Sharing the file, not the link","wrong":"Sending index.html to friends, or a path that starts with C:\\Users\\...","right":"Sharing the https link from your host, after you test it in a private window.","why":"A file on your laptop only exists on your laptop. A published link works for anyone. A private window shows you what a new visitor sees."}$sl$::jsonb, $sl${"title":"Publish and test","steps":["Rename your page file to index.html and put it in its own folder.","Drag the folder to app.netlify.com/drop, or use GitHub Pages.","Open the link on a phone. Check the heading, the text and the button.","Send the link to one person and ask if anything was confusing."],"tip":"Published a mistake? Fix the file and drag it again. Static sites update in seconds."}$sl$::jsonb, $sl$[{"question":"Which file name do most static hosts look for first?","options":["home.html","index.html","main.txt","page.html"]},{"question":"What is a fast, free way to put a one-page site online?","options":["Buy a server and install a database.","Drag your folder to a static host like Netlify Drop.","Print the page and scan it.","Keep your laptop switched on and share the folder."]},{"question":"How do you check that your live link works for other people?","options":["It opens on your own laptop.","You open it in a private window and on a phone.","The file name is index.html.","You saved the folder on your desktop."]}]$sl$::jsonb),
  ('graphic-design-1', 'graphic-design', 1, 'Design one clear message', 15, 'Decide the one thing a poster must say, then remove what weakens it.',
   $sl$["Pick one message and one audience.","Build a clear order of attention.","Run the thumbnail test and the five-second test."]$sl$::jsonb, $sl${"title":"A poster with one job","intro":"Your club needs members. A poster in the hallway has one job: make the right student stop and take a photo of the QR code. Every choice should help that one job.","points":["Headline: the one benefit. 'Learn to debate. Thursdays.'","Second line: who it is for and when.","One image or shape: it supports the message, not just decoration.","One action: a QR code or short link, large enough to scan.","Delete every word that does not help someone decide."],"code":"LEARN TO SPEAK UP\nThursdays, 15:30, Room 12\n[QR code] Scan to join the club"}$sl$::jsonb, $sl${"title":"Putting everything on the poster","wrong":"Six events, three logos, two phone numbers and a paragraph of text all on one page.","right":"One headline, one date, one action. Move the rest to a website or a leaflet.","why":"People read hallway posters from two metres away, for about two seconds. Each extra message halves the chance that anyone reads the main one."}$sl$::jsonb, $sl${"title":"Sketch three thumbnails","steps":["Write your message in one sentence. Cut it to seven words or fewer.","Draw three small boxes on paper, about 5 cm wide. Sketch a different layout in each: big type, big photo, big shape.","Hold them at arm's length. Which one do you understand first?","Pick one and list every element you will keep. Aim for four or fewer."],"tip":"If a sketch only works at full size, it will fail on a phone screen. Design small first."}$sl$::jsonb, $sl$[{"question":"A hallway poster is seen for about two seconds from two metres away. How many main messages should it carry?","options":["As many as fit","One","Five","Zero, just a logo"]},{"question":"Which line works best as a poster headline?","options":["Riverside Debate Club is a club that meets on Thursdays in Room 12 and welcomes new members.","Learn to speak up. Thursdays.","Welcome to our page. We have many fun activities for students of all ages.","Debate club information."]},{"question":"What is the thumbnail test for?","options":["Checking whether the design still reads when it is small.","Counting the words.","Choosing a printer.","Finding spelling mistakes."]}]$sl$::jsonb),
  ('graphic-design-2', 'graphic-design', 2, 'Colour and type that work together', 15, 'Pick two fonts and a small colour palette that stays readable everywhere.',
   $sl$["Balance colour with the 60-30-10 rule.","Limit yourself to two font families.","Check contrast for text."]$sl$::jsonb, $sl${"title":"Two fonts, three colours","intro":"Good design feels calm. That calm comes from limits: two fonts, three colours, and contrast you can measure.","points":["Fonts: pick one bold display font for headings and one simple body font. If unsure, use one family in two weights.","Colours: one dominant background (60%), one second colour for large shapes (30%), one accent for actions (10%).","Text contrast: aim for a contrast ratio of at least 4.5 to 1 for body text.","Screenshot the design and turn it to greyscale. Is everything still readable?","Use colour for meaning, not decoration. One accent colour on the button."],"code":"Background  #EEF0F3  (60%)\nSupport     #FFB300  (30%)\nAccent      #0E0E10  (10%, buttons and headline)\nHeadings    One bold family\nBody text   One clean family"}$sl$::jsonb, $sl${"title":"Pairing two fancy fonts and five colours","wrong":"A script headline, a different display font for subheads, plus neon green, pink, orange, purple and blue.","right":"One bold heading font, one clean body font, and one accent colour for the action.","why":"Each new font and colour adds noise. Decorative scripts are also hard to read at small sizes, especially on a phone."}$sl$::jsonb, $sl${"title":"Build your palette","steps":["Choose one background colour, one text colour and one accent colour. Write down their codes, such as #EEF0F3, #0E0E10 and #FFB300.","Check the text colour on the background with a free contrast checker online. Aim for 4.5:1 or more.","Pick two fonts: one for headings, one for body text.","Make a small test with one heading, two lines of text and one button. Turn it to greyscale. Can you still find the button?"],"tip":"Readable colours look better to everyone, not only to people with low vision."}$sl$::jsonb, $sl$[{"question":"How many font families should a small poster or page usually use?","options":["Five or more","Two","Seven","One per paragraph"]},{"question":"What does the 60-30-10 rule describe?","options":["Font sizes in a heading.","A balanced share of a dominant colour, a support colour and an accent.","The time it takes to design a poster.","The number of pages a site needs."]},{"question":"Your body text is light grey on white and hard to read. What is the best fix?","options":["Make the text bigger only.","Use a darker text colour so contrast reaches at least 4.5 to 1.","Add a drop shadow.","Use yellow text."]}]$sl$::jsonb),
  ('graphic-design-3', 'graphic-design', 3, 'Make a poster people can read', 15, 'Use alignment, spacing and the right export size so your design works in print and on a phone.',
   $sl$["Align every element to a simple grid.","Give text room to breathe.","Export the right file sizes for print and social media."]$sl$::jsonb, $sl${"title":"Grid, space, export","intro":"A readable poster is not a lucky accident. Set a grid, tuck elements into it, add space, then export the right file for each place you share it.","points":["Use a three-column grid. Keep text and images inside the columns and keep spacing consistent: 8, 16 or 24 pixels.","Leave a margin around the edges and space between blocks. White space is what makes text easy to scan.","Line up the left edge of the headline, the paragraph and the button. One strong alignment beats many.","Export sizes: A4 at 300 dpi for print; 1080 by 1080 pixels for social media posts; 1200 by 630 pixels for a link preview.","Check the file size. Large photos can make a poster heavy; compress them before sharing."],"code":"A4 print           210 x 297 mm, 300 dpi\nSocial square      1080 x 1080 px\nLink preview       1200 x 630 px"}$sl$::jsonb, $sl${"title":"Centering everything and touching the edges","wrong":"Headings, paragraphs and the QR code sit at different heights, text touches the edge, and the export is a blurry phone photo.","right":"One grid, one left edge, clear margins of at least 5% of the poster width, and an export at the exact size needed.","why":"Misaligned elements feel messy even when the viewer cannot say why. Text without margins is hard to read and gets cut off when printed or cropped on a phone."}$sl$::jsonb, $sl${"title":"Design one A4 poster","steps":["Open Canva, Figma or pen and paper. Set an A4 canvas.","Turn on rulers or guides. Leave a margin around all four edges.","Place your headline, one supporting line and the action on the same grid. Use the same spacing between blocks.","Export a PDF for print and a 1080 by 1080 PNG for social media.","View the PNG on a phone. Is the action readable without zooming?"],"tip":"You only need one good poster to advertise a club. Repeat the same layout each week and change the text."}$sl$::jsonb, $sl$[{"question":"Why should elements share one alignment and clear margins?","options":["It uses more ink.","It makes the design easier to scan, and it prints without cuts.","It makes the file larger.","It replaces the need for a message."]},{"question":"Which export size fits an Instagram or WhatsApp square post?","options":["1080 x 1080 pixels","1200 x 630 pixels","4000 x 6000 pixels","100 x 100 pixels"]},{"question":"Your poster text sits close to the edge and is cut off when printed. What is the fix?","options":["Make the text bigger.","Add a margin around the edges.","Change the font.","Export as a photo."]}]$sl$::jsonb),
  ('coding-1', 'coding', 1, 'Think in steps: variables and decisions', 15, 'Break a task into small steps, store information in variables, and let the program choose what to do.',
   $sl$["Write plain-language steps before any code.","Store and change values in variables.","Use if and else to make a choice."]$sl$::jsonb, $sl${"title":"A club check-in, in plain steps","intro":"Computers do exactly what you tell them, in order. The skill is not typing fast. It is writing the steps clearly.","points":["A variable is a named box that holds a value: let points = 0;","An if statement asks a yes/no question. else handles the other case.","Write a plan in English first. Each line of the plan becomes one line of code."],"code":"let points = 0;\nlet attended = true;\n\nif (attended) {\n  points = points + 10;\n  console.log(\"Welcome back! You have \" + points + \" points.\");\n} else {\n  console.log(\"See you at the next meeting.\");\n}"}$sl$::jsonb, $sl${"title":"Writing the whole program before testing it","wrong":"Typing 100 lines, running them once, and facing 20 errors at the same time.","right":"Write five lines, run them, check the output. Then add five more.","why":"Small steps make errors easy to find. When one line fails, the fault is in the last change you made."}$sl$::jsonb, $sl${"title":"Plan a points checker","steps":["Write a plan in English for a club points counter with three rules: new member = 0 points, attends a meeting = +10 points, attends three meetings = a badge.","Turn each rule into one if statement.","Run your code after each step and print the result.","Test three cases: a new member, someone who attended once, and someone who attended three times."],"tip":"If a step is hard to explain in one sentence, split it into two steps."}$sl$::jsonb, $sl$[{"question":"What is a variable?","options":["A named place that stores a value.","A kind of web page.","A type of printer.","A message to the user."]},{"question":"Which code runs when the condition in an if statement is false?","options":["The if block","The else block","Both blocks","Nothing ever"]},{"question":"Why test your code after each small step?","options":["It looks nicer.","It makes errors easier to find.","It makes the computer faster.","You do not need to plan."]}]$sl$::jsonb),
  ('coding-2', 'coding', 2, 'Repeat work with loops and functions', 15, 'Use loops to do the same job many times and functions to name a job you can reuse.',
   $sl$["Use a loop over a list.","Write a function that takes input and returns a value.","Reuse code instead of copying it."]$sl$::jsonb, $sl${"title":"One function, thirty students","intro":"If you copy the same code five times, a change means five edits. Loops repeat work. Functions name it.","points":["An array holds a list: let names = [\"Maya\", \"Arjun\", \"Zoya\"];","A for...of loop runs the same code for every item in the list.","A function packs steps under a name. Send values in, get a result out.","Call the function as many times as you need. Change it once and every call gets the fix."],"code":"function badgeFor(meetings) {\n  if (meetings >= 3) {\n    return \"Gold badge\";\n  }\n  return \"Keep going\";\n}\n\nlet meetings = [1, 3, 2, 4];\nfor (let count of meetings) {\n  console.log(count + \" meetings: \" + badgeFor(count));\n}"}$sl$::jsonb, $sl${"title":"Copying the same code again and again","wrong":"Twenty identical if blocks, one for each student.","right":"One badgeFor function, called inside one loop.","why":"Copied code is easy to get wrong: change one copy and forget another. A function gives the rule one home."}$sl$::jsonb, $sl${"title":"Badge day","steps":["Write a function that takes a number of meetings and returns a label.","Create an array with the meeting counts for four members.","Use a loop to print the label for each member.","Change the rule from three meetings to two. How many places do you edit? Aim for one."],"tip":"Name functions with an action: badgeFor, countTotal, findNext."}$sl$::jsonb, $sl$[{"question":"What does a loop do?","options":["Repeats a set of steps for each item.","Stores a password.","Makes a web page look nice.","Deletes your code."]},{"question":"Why put a rule inside a function?","options":["To make the file bigger.","So you can reuse it and change it in one place.","Because loops cannot contain if statements.","So the code runs without being called."]},{"question":"What does this code print? let total = 0; for (let n of [2, 4, 6]) { total = total + n; } console.log(total);","options":["12","246","6","0"]}]$sl$::jsonb),
  ('coding-3', 'coding', 3, 'Build a tiny useful tool', 20, 'Plan, build and test a small working tool that solves one real problem for your class or club.',
   $sl$["Turn one real problem into a small tool.","Connect input, logic and output in one HTML file.","Test with a real user and publish it."]$sl$::jsonb, $sl${"title":"The focus block planner","intro":"A tool does not need an app store or a server. One HTML file with a few lines of JavaScript can save your class time every week. Here is a small example: a student enters how many minutes they have, and the tool plans focus blocks and breaks.","points":["Input: one field and one button. Keep it to one question.","Logic: read the value, check for bad input, and calculate the answer.","Output: show the result in plain words, in the same place every time.","Test four cases: 30, 60, 0 and an empty field."],"code":"<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n  <title>Focus block planner</title>\n</head>\n<body>\n  <h1>Focus block planner</h1>\n  <label for=\"minutes\">Minutes of work</label>\n  <input id=\"minutes\" type=\"number\" value=\"30\" min=\"0\" />\n  <button id=\"plan\" type=\"button\">Plan my blocks</button>\n  <p id=\"out\"></p>\n  <script>\n    const button = document.getElementById(\"plan\");\n    const out = document.getElementById(\"out\");\n    button.addEventListener(\"click\", () => {\n      const minutes = Number(document.getElementById(\"minutes\").value);\n      if (!minutes || minutes <= 0) {\n        out.textContent = \"Enter the minutes you have.\";\n        return;\n      }\n      const blocks = Math.ceil(minutes / 25);\n      out.textContent = minutes + \" minutes = \" + blocks + \" focus block(s) of 25 minutes, plus a short break.\";\n    });\n  </script>\n</body>\n</html>"}$sl$::jsonb, $sl${"title":"Starting with ten features","wrong":"Adding accounts, a database, dark mode and five pages before the calculator works for one input.","right":"Build the smallest version that helps one person. Test it. Then add one feature at a time.","why":"Small tools get finished and used. Big plans often stay unfinished. A working tool you share today teaches more than a perfect plan next month."}$sl$::jsonb, $sl${"title":"Ship a one-file tool","steps":["Ask three classmates what small task takes them too long. Pick one that fits one input and one output, such as a study timer, a points counter or an event countdown.","Write the plan in English: input, steps, output.","Build it in one HTML file with HTML, CSS and JavaScript.","Test four cases, including bad input like an empty field.","Open it on a phone and share the link with the classmate who had the problem. Ask what confused them."],"tip":"The project guide in SkillLoop ends with launching your own tool. This lesson is the base for it."}$sl$::jsonb, $sl$[{"question":"What is the smallest useful version of a tool?","options":["A version that solves one real problem for one person.","A version with every feature you can imagine.","A version with no users.","A version that needs a server."]},{"question":"In the planner example, what happens when the user enters 0 minutes?","options":["It shows a helpful message and stops.","It crashes the page.","It plans 0 blocks.","It deletes the input."]},{"question":"What should you do right after your tool works for one input?","options":["Test normal and bad inputs, then share it with a real user.","Add ten more features before anyone sees it.","Rewrite it in another language.","Wait until next year."]}]$sl$::jsonb);

insert into public.lesson_keys (lesson_id, answers, explanations) values
  ('web-design-1', $sl$[1,1,1]$sl$::jsonb, $sl$["Use one h1 per page for the main title. header is a container; the title goes inside it.","An unordered list (ul) is made for a set of items. Each item sits in its own li.","Headings describe the structure. Assistive tools and search engines read that structure, so use h1, then h2, in order."]$sl$::jsonb),
  ('web-design-2', $sl$[1,1,1]$sl$::jsonb, $sl$["The first screen answers three questions fast. Details can come further down the page.","One strong accent colour tells the eye where to go. Other links stay quiet.","Dark text on a light background gives strong contrast. 16 to 18 pixels stays readable without zooming."]$sl$::jsonb),
  ('web-design-3', $sl$[1,1,1]$sl$::jsonb, $sl$["index.html is the default file a host shows when someone opens your link.","Static hosts take your files and give you a public https link. No server setup is needed.","A private window has no saved sign-ins or cache from your tests. A phone shows the real visitor experience."]$sl$::jsonb),
  ('graphic-design-1', $sl$[1,1,0]$sl$::jsonb, $sl$["One message has a chance to land. Five messages compete and the viewer remembers none.","It gives a benefit and a time in five words. The other lines are long or vague.","A design that survives at thumbnail size also works across a hallway or on a phone."]$sl$::jsonb),
  ('graphic-design-2', $sl$[1,1,1]$sl$::jsonb, $sl$["One heading family and one body family is enough. More fonts compete for attention.","Use the dominant colour most, the support colour less, and the accent only for actions and highlights.","Contrast is the main cause. A darker text colour fixes it for every reader."]$sl$::jsonb),
  ('graphic-design-3', $sl$[1,0,1]$sl$::jsonb, $sl$["A shared alignment looks tidy. Margins stop text from being cut when printed or cropped.","Square posts are 1080 by 1080 pixels. 1200 by 630 is a link preview.","A margin keeps every element inside the safe area of the page."]$sl$::jsonb),
  ('coding-1', $sl$[0,1,1]$sl$::jsonb, $sl$["A variable has a name and holds a value that can change while the program runs.","else is the branch the program takes when the if condition is not true.","When a small step fails, you know exactly where to look."]$sl$::jsonb),
  ('coding-2', $sl$[0,1,0]$sl$::jsonb, $sl$["A loop runs the same block of code again for every item in a list or range.","A function gives a rule one home. Change it once and every call uses the new version.","The loop adds each number: 2 + 4 + 6 = 12."]$sl$::jsonb),
  ('coding-3', $sl$[0,0,0]$sl$::jsonb, $sl$["Start with one problem, one input and one output. Add more only after it works.","The check if (!minutes || minutes <= 0) catches zero and empty input and shows a message instead.","Real users find the confusing parts fast. Share early and improve from there."]$sl$::jsonb);

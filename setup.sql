-- Run once in Supabase: SQL Editor > New query > Run
create table progress(user_id uuid references auth.users on delete cascade, lesson text, primary key(user_id,lesson));
create table unlocks(user_id uuid references auth.users on delete cascade, skill text, primary key(user_id,skill));
create table answers(lesson text primary key, correct int not null);
create table guides(skill text primary key, steps text not null);
alter table progress enable row level security;
alter table unlocks enable row level security;
alter table answers enable row level security;
alter table guides enable row level security;
create policy own_progress on progress for select using (user_id = auth.uid());
create policy own_unlocks on unlocks for select using (user_id = auth.uid());
create policy unlocked_guides on guides for select using (exists(select 1 from unlocks u where u.skill=guides.skill and u.user_id=auth.uid()));
insert into answers values ('web0',1),('web1',2),('web2',0),('des0',2),('des1',0),('des2',1),('cod0',0),('cod1',1),('cod2',2);
insert into guides values
('web','Write the event name, date, place and one reason to come.|Sketch a heading, details and a button on paper.|Create index.html with h1, p and a link.|Add a style block: background colour, readable font, spacing.|Add the viewport meta tag and test on a phone.|Ask two people to find the date. Fix what slows them down.'),
('des','Pick one message, such as Clean Our Park.|Sketch three small layouts and choose the clearest.|Make the message the largest element.|Group date, time and place together.|Use one dark, one light and one accent colour.|View it from across a room and fix what you cannot read.'),
('cod','List three subjects and their minutes.|Store the minutes in an array.|Loop through the array and add them.|Print the total in hours and minutes.|Show a break reminder above 90 minutes.|Test with an empty list, 0 and a large number.');
create function pass_lesson(p_lesson text, p_answer int) returns boolean language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not exists(select 1 from answers where lesson=p_lesson and correct=p_answer) then return false; end if;
  insert into progress values(auth.uid(),p_lesson) on conflict do nothing;
  return true;
end $$;
create function unlock_guide(p_skill text) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if exists(select 1 from unlocks where user_id=auth.uid() and skill=p_skill) then return; end if;
  if (select count(*) from progress where user_id=auth.uid())*30 - (select count(*) from unlocks where user_id=auth.uid())*60 < 60 then raise exception 'Not enough credits'; end if;
  insert into unlocks values(auth.uid(),p_skill);
end $$;

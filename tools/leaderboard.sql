-- לוח התוצאות של חדר הלימוד (Supabase). מריצים פעם אחת ב-SQL Editor.
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  quiz text not null check (quiz in ('ktiva/quiz','ktiva/exam','mavo/quiz','mavo/hard','mavo/hai','digital/practice','digital/set1','digital/set2')),
  name text not null check (char_length(btrim(name)) between 1 and 24),
  correct int not null check (correct >= 0),
  total int not null check (total between 1 and 300),
  created_at timestamptz not null default now(),
  check (correct <= total)
);
alter table public.scores enable row level security;
drop policy if exists "anyone can add a score" on public.scores;
drop policy if exists "anyone can read scores" on public.scores;
create policy "anyone can add a score" on public.scores for insert to anon with check (true);
create policy "anyone can read scores" on public.scores for select to anon using (true);
grant select, insert on public.scores to anon;
create or replace view public.leaderboard with (security_invoker = true) as
  select quiz, name,
         max(round(100.0 * correct / total))::int as best,
         sum(total)::int as answered,
         count(*)::int as attempts
  from public.scores
  group by quiz, name;
grant select on public.leaderboard to anon;

-- עדכון 2: הסרת ציונים עצמית. לכל מכשיר יש קוד אקראי (owner) שנשמר רק אצלו.
alter table public.scores add column if not exists owner uuid;
drop policy if exists "anyone can read scores" on public.scores;
revoke select on public.scores from anon;
create or replace view public.leaderboard with (security_invoker = false) as
  select quiz, name,
         max(round(100.0 * correct / total))::int as best,
         sum(total)::int as answered,
         count(*)::int as attempts
  from public.scores
  group by quiz, name;
grant select on public.leaderboard to anon;
create or replace function public.delete_my_scores(p_owner uuid, p_quiz text)
returns int language sql security definer set search_path = public as $$
  with d as (delete from public.scores where owner = p_owner and quiz = p_quiz returning 1)
  select count(*)::int from d;
$$;
revoke all on function public.delete_my_scores(uuid, text) from public;
grant execute on function public.delete_my_scores(uuid, text) to anon;

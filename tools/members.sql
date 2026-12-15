-- חדר הלימוד: רשימת חברים (Supabase). מריצים פעם אחת ב-SQL Editor.
-- הטבלה סגורה לגמרי לגולשים. הגישה אליה רק דרך שלוש הפונקציות למטה.

create table if not exists public.members (
  email text primary key check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 120),
  status text not null default 'pending' check (status in ('pending','approved','blocked')),
  tokens text[] not null default '{}',      -- קודי המכשירים שחוברו (עד 3)
  note text,                                 -- הערה שלך, למשל "שילם בביט 12.12"
  requested_at timestamptz not null default now(),
  approved_at timestamptz
);
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;

-- 1. מישהו לחץ "שילמתי": נרשם כממתין. מחזיר new / pending / approved
create or replace function public.request_access(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare e text := lower(btrim(coalesce(p_email, ''))); s text;
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(e) > 120 then return 'invalid'; end if;
  insert into public.members(email) values (e) on conflict (email) do nothing;
  if found then return 'new'; end if;
  select status into s from public.members where email = e;
  return case when s = 'approved' then 'approved' else 'pending' end;
end $$;

-- 2. כניסה: אם האימייל מאושר ויש מקום (עד 3 מכשירים), מחזיר ok:<קוד>. אחרת none / pending / limit
create or replace function public.claim_access(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare e text := lower(btrim(coalesce(p_email, ''))); m public.members; t text;
begin
  select * into m from public.members where email = e for update;
  if not found then return 'none'; end if;
  if m.status <> 'approved' then return 'pending'; end if;
  if cardinality(m.tokens) >= 3 then return 'limit'; end if;
  t := gen_random_uuid()::text;
  update public.members set tokens = tokens || t where email = e;
  return 'ok:' || t;
end $$;

-- 3. בדיקה שהקוד שבמכשיר עדיין תקף (כל עמוד באתר קורא לזה פעם בכל ביקור)
create or replace function public.check_access(p_token text)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.members where status = 'approved' and p_token = any(tokens));
$$;

revoke all on function public.request_access(text), public.claim_access(text), public.check_access(text) from public;
grant execute on function public.request_access(text), public.claim_access(text), public.check_access(text) to anon;

-- ---------- שימוש יומיומי (ב-SQL Editor, או ישירות ב-Table Editor) ----------
-- אישור מי ששילם:
--   update public.members set status = 'approved', approved_at = now() where email = 'name@example.com';
-- הוספת חבר מראש (למשל חברים מהתואר שמקבלים בחינם):
--   insert into public.members(email, status, approved_at, note) values ('name@example.com', 'approved', now(), 'חינם') on conflict (email) do update set status = 'approved', approved_at = now();
-- איפוס מכשירים למי שהחליף טלפון:
--   update public.members set tokens = '{}' where email = 'name@example.com';
-- הסרת גישה:
--   update public.members set status = 'blocked', tokens = '{}' where email = 'name@example.com';
-- מי מחכה לאישור:
--   select email, requested_at from public.members where status = 'pending' order by requested_at;

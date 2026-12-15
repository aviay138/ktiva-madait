-- חדר הלימוד: לוח ניהול לחברים (Supabase). מריצים אחרי members.sql, פעם אחת, ב-SQL Editor.
-- 1. מחליפים בשורה האחרונה את YOUR_PASSWORD בסיסמה ארוכה משלך (עדיף משפט), ומריצים.
-- 2. הסיסמה נשמרת מוצפנת (bcrypt). את הלוח פותחים בכתובת /admin/ באתר.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_secret (
  id int primary key default 1 check (id = 1),
  hash text not null
);
alter table public.admin_secret enable row level security;
revoke all on public.admin_secret from anon, authenticated;

-- בדיקת סיסמה פנימית. טעות בסיסמה מושהית שנייה, כדי להקשות על ניחושים
create or replace function public._admin_ok(p text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare h text;
begin
  select hash into h from public.admin_secret where id = 1;
  if h is null or p is null or crypt(p, h) <> h then perform pg_sleep(1); return false; end if;
  return true;
end $$;
revoke all on function public._admin_ok(text) from public, anon, authenticated;

create or replace function public.admin_list(p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._admin_ok(p_pass) then raise exception 'denied'; end if;
  return coalesce((select json_agg(row_to_json(m) order by m.requested_at desc)
    from (select email, status, note, requested_at, approved_at, cardinality(tokens) as devices from public.members) m), '[]'::json);
end $$;

-- הוספה או שינוי סטטוס (pending / approved / blocked). חסימה מנקה גם את המכשירים
create or replace function public.admin_set(p_pass text, p_email text, p_status text, p_note text default null)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare e text := lower(btrim(coalesce(p_email, '')));
begin
  if not public._admin_ok(p_pass) then raise exception 'denied'; end if;
  if p_status not in ('pending', 'approved', 'blocked') then raise exception 'bad status'; end if;
  insert into public.members(email, status, note, approved_at)
    values (e, p_status, p_note, case when p_status = 'approved' then now() end)
  on conflict (email) do update set
    status = excluded.status,
    note = coalesce(excluded.note, public.members.note),
    approved_at = case when excluded.status = 'approved' then coalesce(public.members.approved_at, now()) else public.members.approved_at end,
    tokens = case when excluded.status = 'blocked' then '{}' else public.members.tokens end;
  return true;
end $$;

create or replace function public.admin_reset(p_pass text, p_email text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._admin_ok(p_pass) then raise exception 'denied'; end if;
  update public.members set tokens = '{}' where email = lower(btrim(p_email));
  return true;
end $$;

create or replace function public.admin_delete(p_pass text, p_email text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public._admin_ok(p_pass) then raise exception 'denied'; end if;
  delete from public.members where email = lower(btrim(p_email));
  return true;
end $$;

revoke all on function public.admin_list(text), public.admin_set(text, text, text, text), public.admin_reset(text, text), public.admin_delete(text, text) from public;
grant execute on function public.admin_list(text), public.admin_set(text, text, text, text), public.admin_reset(text, text), public.admin_delete(text, text) to anon;

-- >>> הסיסמה שלך: מחליפים YOUR_PASSWORD ומריצים <<<
insert into public.admin_secret(id, hash) values (1, extensions.crypt('YOUR_PASSWORD', extensions.gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;

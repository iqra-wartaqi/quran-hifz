-- قاعدة بيانات موقع القرآن (Supabase). تُشغَّل مرة واحدة في SQL Editor.
-- المبدأ: كل جدول عليه RLS، والعميل لا يحمل إلا المفتاح العام (anon).
-- العمليات التي تمسّ حسابين (ربط وليّ الأمر) تتم عبر دوال security definer تتحقق بنفسها.

-- ========== الملفات الشخصية ==========
create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  email text not null,
  country text check (char_length(country) <= 40),
  role text not null default 'learner' check (role in ('learner','parent')),
  age int check (age between 3 and 120),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- لا يغيّر المستخدم بريده ولا دوره من هنا
revoke update on public.profiles from authenticated, anon;
grant select on public.profiles to authenticated;
grant update (name, country, age) on public.profiles to authenticated;

-- يُنشأ الملف تلقائياً حين يؤكّد المستخدم بريده أول مرة، من البيانات التي أرسلها في التسجيل
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles(id, name, email, country, role, age)
  values (new.id,
    left(coalesce(nullif(trim(m->>'name'), ''), split_part(new.email, '@', 1)), 60),
    lower(new.email),
    left(m->>'country', 40),
    case when m->>'role' = 'parent' then 'parent' else 'learner' end,
    case when m->>'role' = 'parent' then null
         when (m->>'age') ~ '^\d{1,3}$' and (m->>'age')::int between 3 and 120 then (m->>'age')::int end)
  on conflict (id) do nothing;
  return new;
end $$;
-- لا يُنشأ الملف إلا بعد تأكيد البريد (ضغط الرابط)، فلا يسجّل أحد باسم بريد غيره
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row when (new.email_confirmed_at is not null) execute function public.handle_new_user();
drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_new_user();

-- ========== ملفات الأطفال الذين ليس لهم بريد ==========
create table if not exists public.children(
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  age int check (age between 3 and 25),
  created_at timestamptz not null default now()
);
create index if not exists children_parent on public.children(parent_id);
alter table public.children enable row level security;
drop policy if exists "parent manages children" on public.children;
create policy "parent manages children" on public.children for all to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
grant select, insert, update, delete on public.children to authenticated;

-- ========== ربط وليّ الأمر بحساب ابنه ==========
create table if not exists public.parent_links(
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  child_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','declined','removed')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  expires_at timestamptz not null default now() + interval '7 days',
  unique (parent_id, child_id),
  check (parent_id <> child_id)
);
alter table public.parent_links enable row level security;
-- القراءة والتعديل عبر الدوال أدناه فقط
revoke all on public.parent_links from anon, authenticated;

-- وليّ الأمر يطلب الربط ببريد ابنه. لا يكشف اسم الابن قبل موافقته.
create or replace function public.request_link(child_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare me public.profiles; c public.profiles; l public.parent_links; n int;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then raise exception 'not_signed_in'; end if;
  if me.role <> 'parent' then raise exception 'not_parent'; end if;
  select count(*) into n from public.parent_links where parent_id = me.id and created_at > now() - interval '1 day';
  if n >= 20 then raise exception 'too_many'; end if;
  if lower(trim(child_email)) = me.email then raise exception 'self'; end if;
  select * into c from public.profiles where email = lower(trim(child_email));
  if c.id is null then return 'no_account'; end if;
  if c.role = 'parent' then raise exception 'is_parent'; end if;
  select * into l from public.parent_links where parent_id = me.id and child_id = c.id;
  if l.id is not null then
    if l.status = 'approved' then raise exception 'already_linked'; end if;
    if l.status = 'pending' and l.expires_at > now() then raise exception 'already_pending'; end if;
    update public.parent_links set status = 'pending', created_at = now(), answered_at = null,
      expires_at = now() + interval '7 days' where id = l.id;
  else
    insert into public.parent_links(parent_id, child_id) values (me.id, c.id);
  end if;
  return 'pending';
end $$;

-- الابن يوافق أو يرفض، من حسابه (الدخول نفسه تمّ برابط إلى بريده)
create or replace function public.answer_link(link_id uuid, approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare l public.parent_links;
begin
  select * into l from public.parent_links where id = link_id and child_id = auth.uid();
  if l.id is null then raise exception 'not_found'; end if;
  if l.status <> 'pending' then raise exception 'answered'; end if;
  if l.expires_at < now() then raise exception 'expired'; end if;
  update public.parent_links set status = case when approve then 'approved' else 'declined' end,
    answered_at = now() where id = link_id;
  return case when approve then 'approved' else 'declined' end;
end $$;

-- أيّ الطرفين يلغي الربط أو الطلب
create or replace function public.unlink(link_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.parent_links set status = 'removed', answered_at = now()
  where id = link_id and auth.uid() in (parent_id, child_id);
$$;

-- قائمة طلباتي وروابطي مع بيانات الطرف الآخر اللازمة فقط:
-- الابن يرى اسم وليّ الأمر وبريده ليقرّر، ووليّ الأمر يرى اسم ابنه وعمره بعد الموافقة فقط.
create or replace function public.my_links()
returns table(id uuid, side text, status text, other_id uuid, other_name text, other_email text, other_age int, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select l.id, 'parent', l.status, l.child_id,
         case when l.status = 'approved' then c.name end, c.email,
         case when l.status = 'approved' then c.age end, l.created_at, l.expires_at
  from public.parent_links l join public.profiles c on c.id = l.child_id
  where l.parent_id = auth.uid() and l.status <> 'removed'
  union all
  select l.id, 'child', l.status, l.parent_id, p.name, p.email, null, l.created_at, l.expires_at
  from public.parent_links l join public.profiles p on p.id = l.parent_id
  where l.child_id = auth.uid() and l.status <> 'removed';
$$;

revoke execute on function public.request_link(text), public.answer_link(uuid, boolean), public.unlink(uuid), public.my_links() from public, anon;
grant execute on function public.request_link(text), public.answer_link(uuid, boolean), public.unlink(uuid), public.my_links() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ========== التقدّم (للمزامنة بين الأجهزة) ==========
-- profile = '' لصاحب الحساب، أو معرّف ملف طفل من children
create table if not exists public.progress(
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  profile text not null default '',
  state jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner_id, profile),
  check (pg_column_size(state) < 300000)
);
alter table public.progress enable row level security;
drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()) and (profile = '' or exists (
    select 1 from public.children k where k.id::text = profile and k.parent_id = (select auth.uid()))));
-- وليّ الأمر يقرأ تقدّم ابنه المربوط بموافقته فقط، ولا يعدّله
create or replace function public.is_my_linked_child(child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.parent_links l
    where l.child_id = child and l.parent_id = auth.uid() and l.status = 'approved');
$$;
revoke execute on function public.is_my_linked_child(uuid) from public, anon;
grant execute on function public.is_my_linked_child(uuid) to authenticated;
drop policy if exists "parent reads linked child" on public.progress;
create policy "parent reads linked child" on public.progress for select to authenticated
  using (profile = '' and public.is_my_linked_child(owner_id));
grant select, insert, update, delete on public.progress to authenticated;

-- حذف ملف طفل يحذف تقدّمه
create or replace function public.drop_child_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
begin delete from public.progress where owner_id = old.parent_id and profile = old.id::text; return old; end $$;
drop trigger if exists on_child_deleted on public.children;
create trigger on_child_deleted after delete on public.children for each row execute function public.drop_child_progress();
revoke execute on function public.drop_child_progress() from public, anon, authenticated;

-- ========== «شاركنا فكرتك» ==========
-- يرسلها أي زائر، ولا يقرؤها إلا صاحب الموقع من لوحة Supabase
create table if not exists public.ideas(
  id bigint generated always as identity primary key,
  kind text check (char_length(kind) <= 30),
  body text not null check (char_length(body) between 1 and 3000),
  name text check (char_length(name) <= 80),
  email text check (char_length(email) <= 120),
  site text check (char_length(site) <= 60),
  user_id uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.ideas enable row level security;
drop policy if exists "anyone can send idea" on public.ideas;
create policy "anyone can send idea" on public.ideas for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
revoke all on public.ideas from anon, authenticated;
grant insert (kind, body, name, email, site) on public.ideas to anon, authenticated;

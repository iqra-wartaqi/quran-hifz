-- الدخول من أي جهاز باسم مستخدم ورمز سري (بلا بريد)، 2026-12-12.
-- يُشغَّل مرة واحدة في SQL Editor بعد schema.sql. آمن لإعادة التشغيل.
--
-- الطريقة: كل جهاز يدخل بـ«دخول مجهول» من Supabase Auth (signInAnonymously)، فيحصل على جلسة حقيقية.
-- ثم تتحقّق دوال الخادم أدناه من اسم المستخدم والرمز، وتربط هذا الجهاز بالحساب في جدول device_links.
-- القواعد (RLS) تعرف الحساب بالدالة public.acct(): الحساب المربوط بالجهاز، أو المستخدم نفسه.
-- فحسابات البريد لا تتغيّر (acct() = auth.uid() لها)، والرمز لا يُخزَّن إلا مجزّأً بـ bcrypt،
-- وعدد المحاولات الخاطئة محدود في الخادم نفسه (5 ثم قفل 15 دقيقة يتضاعف حتى 24 ساعة).
--
-- يلزم مرة واحدة من لوحة Supabase: Authentication > Sign In / Providers > Allow anonymous sign-ins = تشغيل.

create extension if not exists pgcrypto with schema extensions;

-- ========== الحساب بلا بريد ==========
alter table public.profiles alter column email drop not null;
alter table public.profiles add column if not exists username text;
create unique index if not exists profiles_username on public.profiles(username) where username is not null;
-- لا يغيّر المستخدم اسم مستخدمه مباشرة (عبر الدوال فقط)
revoke update on public.profiles from authenticated, anon;
grant update (name, country, age) on public.profiles to authenticated;

-- بيانات الدخول: لا يقرؤها العميل أبداً
create table if not exists public.pin_logins(
  account_id uuid primary key references public.profiles(id) on delete cascade,
  ukey text not null unique,              -- اسم المستخدم موحّداً (للمقارنة)
  pin_hash text not null,                 -- bcrypt
  rc_hash text not null,                  -- رمز الاسترداد، bcrypt
  fails int not null default 0,
  locked_until timestamptz,
  rc_fails int not null default 0,
  rc_locked_until timestamptz,
  owner_off boolean not null default false, -- الجهاز الأول (صاحب الحساب) أُخرج بعد تعيين رمز جديد من جهاز آخر
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.pin_logins add column if not exists owner_off boolean not null default false;
alter table public.pin_logins enable row level security;
revoke all on public.pin_logins from anon, authenticated;

-- الأجهزة المربوطة بحساب (كل جهاز له مستخدم مجهول خاص به)
create table if not exists public.device_links(
  device_id uuid primary key references auth.users(id) on delete cascade,
  account_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists device_links_account on public.device_links(account_id);
alter table public.device_links enable row level security;
revoke all on public.device_links from anon, authenticated;

-- محاولات خاطئة من كل جهاز (حدّ إضافي ضد تجربة رموز كثيرة على أسماء كثيرة)
create table if not exists public.login_fails(
  device_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists login_fails_dev on public.login_fails(device_id, at);
alter table public.login_fails enable row level security;
revoke all on public.login_fails from anon, authenticated;

-- ========== من صاحب الحساب على هذا الجهاز؟ ==========
create or replace function public.acct() returns uuid
language sql stable security definer set search_path = '' as $$
  select coalesce((select d.account_id from public.device_links d where d.device_id = auth.uid()),
    case when exists (select 1 from public.pin_logins p where p.account_id = auth.uid() and p.owner_off) then null else auth.uid() end);
$$;
revoke execute on function public.acct() from public, anon;
grant execute on function public.acct() to authenticated;

-- ========== القواعد بعد التحديث: auth.uid() صار acct() ==========
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select public.acct()));
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select public.acct())) with check (id = (select public.acct()));

alter table public.children alter column parent_id set default public.acct();
drop policy if exists "parent manages children" on public.children;
create policy "parent manages children" on public.children for all to authenticated
  using (parent_id = (select public.acct())) with check (parent_id = (select public.acct()));

alter table public.progress alter column owner_id set default public.acct();
drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress for all to authenticated
  using (owner_id = (select public.acct()))
  with check (owner_id = (select public.acct()) and (profile = '' or exists (
    select 1 from public.children k where k.id::text = profile and k.parent_id = (select public.acct()))));

create or replace function public.is_my_linked_child(child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.parent_links l
    where l.child_id = child and l.parent_id = public.acct() and l.status = 'approved');
$$;

-- ربط وليّ الأمر: بالبريد كما كان، أو باسم مستخدم الابن
create or replace function public.request_link(child_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare me public.profiles; c public.profiles; l public.parent_links; n int; x text := lower(trim(child_email));
begin
  select * into me from public.profiles where id = public.acct();
  if me.id is null then raise exception 'not_signed_in'; end if;
  if me.role <> 'parent' then raise exception 'not_parent'; end if;
  select count(*) into n from public.parent_links where parent_id = me.id and created_at > now() - interval '1 day';
  if n >= 20 then raise exception 'too_many'; end if;
  if x = me.email then raise exception 'self'; end if;
  if position('@' in x) > 0 then
    select * into c from public.profiles where email = x;
  else
    select p.* into c from public.profiles p join public.pin_logins k on k.account_id = p.id where k.ukey = public.ukey(x);
  end if;
  if c.id is null then return 'no_account'; end if;
  if c.id = me.id then raise exception 'self'; end if;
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

create or replace function public.answer_link(link_id uuid, approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare l public.parent_links;
begin
  select * into l from public.parent_links where id = link_id and child_id = public.acct();
  if l.id is null then raise exception 'not_found'; end if;
  if l.status <> 'pending' then raise exception 'answered'; end if;
  if l.expires_at < now() then raise exception 'expired'; end if;
  update public.parent_links set status = case when approve then 'approved' else 'declined' end,
    answered_at = now() where id = link_id;
  return case when approve then 'approved' else 'declined' end;
end $$;

create or replace function public.unlink(link_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.parent_links set status = 'removed', answered_at = now()
  where id = link_id and public.acct() in (parent_id, child_id);
$$;

-- الطرف الآخر يظهر ببريده، أو باسم مستخدمه إن لم يكن له بريد
create or replace function public.my_links()
returns table(id uuid, side text, status text, other_id uuid, other_name text, other_email text, other_age int, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select l.id, 'parent', l.status, l.child_id,
         case when l.status = 'approved' then c.name end, coalesce(c.email, c.username),
         case when l.status = 'approved' then c.age end, l.created_at, l.expires_at
  from public.parent_links l join public.profiles c on c.id = l.child_id
  where l.parent_id = public.acct() and l.status <> 'removed'
  union all
  select l.id, 'child', l.status, l.parent_id, p.name, coalesce(p.email, p.username), null, l.created_at, l.expires_at
  from public.parent_links l join public.profiles p on p.id = l.parent_id
  where l.child_id = public.acct() and l.status <> 'removed';
$$;

-- ========== أدوات ==========
-- توحيد اسم المستخدم: حروف صغيرة، أرقام غربية، بلا تشكيل، والألف والياء والتاء المربوطة موحّدة
create or replace function public.ukey(u text) returns text
language sql immutable set search_path = '' as $$
  select translate(
    regexp_replace(lower(trim(coalesce(u, ''))), '[ًٌٍَُِّْٰـ]', '', 'g'),
    'أإآٱىة٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹',
    'اااايه01234567890123456789');
$$;
create or replace function public.ukey_ok(k text) returns boolean
language sql immutable set search_path = '' as $$
  select k ~ '^[a-z0-9_.ء-ي]{3,20}$' and k !~ '^[0-9_.]+$';
$$;
-- رمز ضعيف: أقل من 6 أرقام، أو رقم واحد مكرّر، أو أرقام متتالية
create or replace function public.pin_weak(p text) returns boolean
language sql immutable set search_path = '' as $$
  select p is null or p !~ '^[0-9]{6,12}$' or p ~ '^(.)\1+$'
      or position(p in '01234567890123456789') > 0 or position(p in '98765432109876543210') > 0;
$$;
create or replace function public.new_rc() returns text
language sql volatile set search_path = '' as $$
  select lpad(((('x' || encode(extensions.gen_random_bytes(6), 'hex'))::bit(48)::bigint) % 1000000000000)::text, 12, '0');
$$;
create or replace function public.lock_after(n int) returns timestamptz
language sql stable set search_path = '' as $$
  select case when n >= 5 then now() + least(interval '15 minutes' * power(2, n - 5), interval '24 hours') end;
$$;
-- هل تجاوز هذا الجهاز 30 محاولة خاطئة في الساعة؟
create or replace function public.device_blocked() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.login_fails where device_id = auth.uid() and at > now() - interval '1 hour') >= 30;
$$;
create or replace function public.device_fail() returns void
language sql security definer set search_path = '' as $$
  delete from public.login_fails where device_id = auth.uid() and at < now() - interval '1 day';
  insert into public.login_fails(device_id) values (auth.uid());
$$;

-- ========== الدوال التي يستدعيها الموقع ==========
-- هل الاسم متاح؟ ok | taken | invalid
create or replace function public.pin_available(u text) returns text
language sql stable security definer set search_path = '' as $$
  select case when not public.ukey_ok(public.ukey(u)) then 'invalid'
              when exists (select 1 from public.pin_logins where ukey = public.ukey(u)) then 'taken' else 'ok' end;
$$;

-- إنشاء حساب باسم مستخدم ورمز (أو إضافتهما لحساب بالبريد). يُرجع رمز الاسترداد مرة واحدة.
create or replace function public.pin_register(u text, pin text, p_name text default null, p_country text default null,
  p_age int default null, p_role text default 'learner') returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); a uuid := public.acct(); k text := public.ukey(u); rc text := public.new_rc(); prof public.profiles;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.ukey_ok(k) then raise exception 'bad_username'; end if;
  if public.pin_weak(pin) then raise exception 'weak_pin'; end if;
  if exists (select 1 from public.pin_logins where ukey = k) then raise exception 'username_taken'; end if;
  select * into prof from public.profiles where id = a;
  if prof.id is null then
    -- حساب جديد: لهذا الجهاز وحده (مستخدم مجهول بلا حساب بعد)
    if a <> uid then raise exception 'not_signed_in'; end if;
    insert into public.profiles(id, name, email, country, role, age, username)
    values (uid, left(coalesce(nullif(trim(p_name), ''), trim(u)), 60), null, left(p_country, 40),
      case when p_role = 'parent' then 'parent' else 'learner' end,
      case when p_role <> 'parent' and p_age between 3 and 120 then p_age end, trim(u));
    a := uid;
  else
    if exists (select 1 from public.pin_logins where account_id = a) then raise exception 'has_username'; end if;
    update public.profiles set username = trim(u) where id = a;
  end if;
  insert into public.pin_logins(account_id, ukey, pin_hash, rc_hash)
  values (a, k, extensions.crypt(pin, extensions.gen_salt('bf', 8)), extensions.crypt(rc, extensions.gen_salt('bf', 8)));
  return rc;
exception when unique_violation then raise exception 'username_taken';
end $$;

-- الدخول من جهاز آخر: يربط هذا الجهاز (مستخدمه المجهول) بالحساب.
-- يُرجع {ok:true} أو {ok:false, err:'bad'|'locked'|'too_many', wait:ثوانٍ, left:محاولات باقية}
create or replace function public.pin_login(u text, pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.pin_logins;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if public.device_blocked() then return jsonb_build_object('ok', false, 'err', 'too_many', 'wait', 3600); end if;
  select * into r from public.pin_logins where ukey = public.ukey(u) for update;
  if exists (select 1 from public.profiles where id = uid) and uid is distinct from r.account_id then raise exception 'signed_in'; end if;
  if r.account_id is null then perform public.device_fail(); return jsonb_build_object('ok', false, 'err', 'bad'); end if;
  if r.locked_until > now() then
    return jsonb_build_object('ok', false, 'err', 'locked', 'wait', ceil(extract(epoch from r.locked_until - now())));
  end if;
  if r.pin_hash = extensions.crypt(coalesce(pin, ''), r.pin_hash) then
    update public.pin_logins set fails = 0, locked_until = null, owner_off = case when uid = r.account_id then false else owner_off end
      where account_id = r.account_id;
    if uid <> r.account_id then
      insert into public.device_links(device_id, account_id) values (uid, r.account_id)
        on conflict (device_id) do update set account_id = excluded.account_id, created_at = now();
    end if;
    return jsonb_build_object('ok', true);
  end if;
  perform public.device_fail();
  update public.pin_logins set fails = fails + 1, locked_until = public.lock_after(fails + 1)
    where account_id = r.account_id returning * into r;
  return jsonb_build_object('ok', false, 'err', case when r.locked_until is null then 'bad' else 'locked' end,
    'wait', coalesce(ceil(extract(epoch from r.locked_until - now())), 0), 'left', greatest(0, 5 - r.fails));
end $$;

-- نسيت الرمز: رمز الاسترداد يعيّن رمزاً جديداً، ويُخرج الأجهزة الأخرى، ويُعطى رمز استرداد جديد.
-- يُرجع {ok:true, rc:'...'} أو {ok:false, err, wait, left}
create or replace function public.pin_reset(u text, rc text, new_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.pin_logins; nrc text := public.new_rc(); c text := regexp_replace(coalesce(rc, ''), '\D', '', 'g');
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if public.pin_weak(new_pin) then raise exception 'weak_pin'; end if;
  if public.device_blocked() then return jsonb_build_object('ok', false, 'err', 'too_many', 'wait', 3600); end if;
  select * into r from public.pin_logins where ukey = public.ukey(u) for update;
  if r.account_id is null then perform public.device_fail(); return jsonb_build_object('ok', false, 'err', 'bad'); end if;
  if exists (select 1 from public.profiles where id = uid) and public.acct() <> r.account_id then raise exception 'signed_in'; end if;
  if r.rc_locked_until > now() then
    return jsonb_build_object('ok', false, 'err', 'locked', 'wait', ceil(extract(epoch from r.rc_locked_until - now())));
  end if;
  if r.rc_hash = extensions.crypt(c, r.rc_hash) then
    update public.pin_logins set pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf', 8)),
      rc_hash = extensions.crypt(nrc, extensions.gen_salt('bf', 8)), fails = 0, locked_until = null,
      rc_fails = 0, rc_locked_until = null, updated_at = now(),
      owner_off = (uid <> r.account_id and (select p.email from public.profiles p where p.id = r.account_id) is null)
      where account_id = r.account_id;
    delete from public.device_links where account_id = r.account_id and device_id <> uid;
    if uid <> r.account_id then
      insert into public.device_links(device_id, account_id) values (uid, r.account_id)
        on conflict (device_id) do update set account_id = excluded.account_id, created_at = now();
    end if;
    return jsonb_build_object('ok', true, 'rc', nrc);
  end if;
  perform public.device_fail();
  update public.pin_logins set rc_fails = rc_fails + 1, rc_locked_until = public.lock_after(rc_fails + 1)
    where account_id = r.account_id returning * into r;
  return jsonb_build_object('ok', false, 'err', case when r.rc_locked_until is null then 'bad' else 'locked' end,
    'wait', coalesce(ceil(extract(epoch from r.rc_locked_until - now())), 0), 'left', greatest(0, 5 - r.rc_fails));
end $$;

-- تغيير الرمز من داخل الحساب (بالرمز الحالي)
create or replace function public.pin_change(old_pin text, new_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.pin_logins;
begin
  if public.pin_weak(new_pin) then raise exception 'weak_pin'; end if;
  select * into r from public.pin_logins where account_id = public.acct() for update;
  if r.account_id is null then raise exception 'no_username'; end if;
  if r.locked_until > now() then
    return jsonb_build_object('ok', false, 'err', 'locked', 'wait', ceil(extract(epoch from r.locked_until - now())));
  end if;
  if r.pin_hash = extensions.crypt(coalesce(old_pin, ''), r.pin_hash) then
    update public.pin_logins set pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf', 8)), fails = 0,
      locked_until = null, updated_at = now() where account_id = r.account_id;
    return jsonb_build_object('ok', true);
  end if;
  update public.pin_logins set fails = fails + 1, locked_until = public.lock_after(fails + 1)
    where account_id = r.account_id returning * into r;
  return jsonb_build_object('ok', false, 'err', case when r.locked_until is null then 'bad' else 'locked' end,
    'wait', coalesce(ceil(extract(epoch from r.locked_until - now())), 0), 'left', greatest(0, 5 - r.fails));
end $$;

-- الخروج: يفكّ ربط هذا الجهاز بالحساب
create or replace function public.pin_logout() returns void
language sql security definer set search_path = '' as $$
  delete from public.device_links where device_id = auth.uid();
$$;

-- الصلاحيات: الدوال المساعدة لا تُستدعى من الموقع مباشرة
revoke execute on function public.ukey(text), public.ukey_ok(text), public.pin_weak(text), public.new_rc(),
  public.lock_after(int), public.device_blocked(), public.device_fail() from public, anon, authenticated;
revoke execute on function public.pin_available(text), public.pin_register(text, text, text, text, int, text),
  public.pin_login(text, text), public.pin_reset(text, text, text), public.pin_change(text, text), public.pin_logout() from public, anon;
grant execute on function public.pin_available(text) to anon, authenticated;
grant execute on function public.pin_register(text, text, text, text, int, text), public.pin_login(text, text),
  public.pin_reset(text, text, text), public.pin_change(text, text), public.pin_logout() to authenticated;

-- تجربة سريعة (لا تكتب شيئاً): يجب أن تُظهر ok و invalid و true
select public.pin_available('test_user_check') as available, public.pin_available('ab') as too_short, public.pin_weak('123456') as weak;

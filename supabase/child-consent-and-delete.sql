-- حماية حسابات الأطفال، وحذف الحساب، وسعة التقدّم.
-- يُشغَّل مرة واحدة في SQL Editor بعد username-login.sql و fix-progress-read.sql. آمن لإعادة التشغيل.
-- لا يحذف حساباً ولا تقدّماً قائماً: القيود على ما يُنشأ بعد تشغيله فقط.
--
-- 1) لا يُنشأ حساب على الخادم لمن هو دون 13 سنة، أو لمتعلّم لم يذكر عمره.
--    الطفل يحفظ على جهازه بلا حساب، أو ينشئ له وليّ أمره ملفاً داخل حسابه هو.
-- 2) إضافة ملف طفل تحتاج موافقة وليّ الأمر، ويُحفظ وقتها ونسختها.
-- 3) دالة delete_my_account: يحذف صاحب الحساب حسابه وكل بياناته بنفسه.
-- 4) سعة التقدّم: الحدّ السابق (300 كيلوبايت) لا يكفي سجلّ من يحفظ القرآن كاملاً.

-- ========== 1) العمر ==========
create or replace function public.child_age_limit() returns int
language sql immutable set search_path = '' as $$ select 13 $$;
revoke execute on function public.child_age_limit() from public, anon, authenticated;

-- حساب البريد: يُرفض الطلب قبل أن يُخزَّن شيء (الأجهزة المجهولة لا بريد لها فلا يشملها)
create or replace function public.refuse_child_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if new.email is not null and coalesce(m->>'role', 'learner') <> 'parent'
     and (m->>'age') ~ '^\d{1,3}$' and (m->>'age')::int < public.child_age_limit() then
    raise exception 'needs_guardian';
  end if;
  return new;
end $$;
revoke execute on function public.refuse_child_signup() from public, anon, authenticated;
drop trigger if exists refuse_child_signup on auth.users;
create trigger refuse_child_signup before insert on auth.users
  for each row execute function public.refuse_child_signup();

-- حساب اسم المستخدم: ملف جديد لمتعلّم يجب أن يُذكر عمره وأن يكون 13 فأكثر.
-- (حساب البريد القائم يضيف اسم مستخدم بلا إنشاء ملف جديد، فلا يمسّه هذا)
create or replace function public.guard_new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null and new.role = 'learner'
     and (new.age is null or new.age < public.child_age_limit()) then
    raise exception 'needs_guardian';
  end if;
  return new;
end $$;
revoke execute on function public.guard_new_profile() from public, anon, authenticated;
drop trigger if exists guard_new_profile on public.profiles;
create trigger guard_new_profile before insert on public.profiles
  for each row execute function public.guard_new_profile();

-- ========== 2) موافقة وليّ الأمر على ملف الطفل ==========
alter table public.children add column if not exists consent_at timestamptz;
alter table public.children add column if not exists consent_version text check (char_length(consent_version) <= 20);
create or replace function public.require_child_consent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if not exists (select 1 from public.profiles p where p.id = new.parent_id and p.role = 'parent') then raise exception 'not_parent'; end if;
    if coalesce(new.consent_version, '') = '' then raise exception 'consent_required'; end if;
    new.consent_at := now();                    -- وقت الخادم لا وقت الجهاز
  else
    new.consent_at := old.consent_at; new.consent_version := old.consent_version; new.parent_id := old.parent_id;
  end if;
  return new;
end $$;
revoke execute on function public.require_child_consent() from public, anon, authenticated;
drop trigger if exists require_child_consent on public.children;
create trigger require_child_consent before insert or update on public.children
  for each row execute function public.require_child_consent();

-- ========== 3) حذف الحساب ==========
-- يحذف: الملف، وملفات الأبناء، والتقدّم، والروابط، واسم المستخدم ورمزه، والأجهزة المربوطة.
-- حساب اسم المستخدم (بلا بريد) يحتاج الرمز السري، حتى لا يحذفه غير صاحبه من جهاز مشترك.
create or replace function public.delete_my_account(pin text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.acct(); r public.pin_logins; em text; devs uuid[];
begin
  if auth.uid() is null or me is null then raise exception 'not_signed_in'; end if;
  select email into em from public.profiles where id = me;
  if not found then raise exception 'not_signed_in'; end if;
  if em is null then
    select * into r from public.pin_logins where account_id = me for update;
    if r.account_id is not null then
      if r.locked_until > now() then
        return jsonb_build_object('ok', false, 'err', 'locked', 'wait', ceil(extract(epoch from r.locked_until - now())));
      end if;
      if r.pin_hash <> extensions.crypt(coalesce(pin, ''), r.pin_hash) then
        update public.pin_logins set fails = fails + 1, locked_until = public.lock_after(fails + 1)
          where account_id = me returning * into r;
        return jsonb_build_object('ok', false, 'err', case when r.locked_until is null then 'bad' else 'locked' end,
          'wait', coalesce(ceil(extract(epoch from r.locked_until - now())), 0), 'left', greatest(0, 5 - r.fails));
      end if;
    end if;
  elsif auth.uid() <> me then
    raise exception 'use_email_login';          -- حساب بريد مفتوح باسم المستخدم من جهاز آخر
  end if;
  select coalesce(array_agg(device_id), '{}') into devs from public.device_links where account_id = me;
  update public.ideas set user_id = null where user_id = me or user_id = any(devs);
  delete from public.progress where owner_id = me;
  delete from public.children where parent_id = me;
  delete from public.login_fails where device_id = me or device_id = any(devs);
  delete from public.profiles where id = me;    -- يحذف الروابط واسم المستخدم والأجهزة المربوطة تبعاً
  delete from auth.users u where u.id = me or (u.id = any(devs) and not exists (select 1 from public.profiles p where p.id = u.id));
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.delete_my_account(text) from public, anon;
grant execute on function public.delete_my_account(text) to authenticated;

-- ========== 4) سعة التقدّم ==========
do $$ declare c text; begin
  for c in select conname from pg_constraint where conrelid = 'public.progress'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) like '%pg_column_size%' loop
    execute format('alter table public.progress drop constraint %I', c);
  end loop;
end $$;
alter table public.progress drop constraint if exists progress_state_size;
alter table public.progress add constraint progress_state_size check (octet_length(state::text) < 2500000);

-- فحص بعد التشغيل (لا يكتب شيئاً): يجب أن تظهر 4 أسطر
select tgname as installed from pg_trigger where tgname in ('refuse_child_signup', 'guard_new_profile', 'require_child_consent') and not tgisinternal
union all select proname from pg_proc where proname = 'delete_my_account';

-- حماية حسابات الأطفال، وحذف الحساب، وسعة التقدّم.
-- يُشغَّل مرة واحدة في SQL Editor بعد username-login.sql و fix-progress-read.sql. آمن لإعادة التشغيل.
-- لا يحذف حساباً ولا تقدّماً قائماً: القيود على ما يُنشأ بعد تشغيله فقط.
--
-- 1) لا يُنشأ حساب على الخادم لمن هو دون 13 سنة، أو لمتعلّم لم يذكر عمره.
--    الطفل يحفظ على جهازه بلا حساب، أو ينشئ له وليّ أمره ملفاً داخل حسابه هو.
-- 2) إضافة ملف طفل تحتاج موافقة مكتوبة من وليّ الأمر بعد دخول جديد برابط بريده، ويُحفظ وقتها ونسختها.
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
     and (coalesce(m->>'age', '') !~ '^\d{1,3}$' or (m->>'age')::int < public.child_age_limit()) then
    raise exception 'needs_guardian';
  end if;
  return new;
end $$;
revoke execute on function public.refuse_child_signup() from public, anon, authenticated;
drop trigger if exists refuse_child_signup on auth.users;
create trigger refuse_child_signup before insert on auth.users
  for each row execute function public.refuse_child_signup();

-- كل ملف جديد لمتعلّم، ببريد أو باسم مستخدم، يجب أن يُذكر عمره وأن يكون 13 فأكثر.
-- (الحسابات القائمة لا يمسّها هذا، ولا إضافة اسم مستخدم إلى حساب بريد)
create or replace function public.guard_new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'learner'
     and (new.age is null or new.age < public.child_age_limit()) then
    raise exception 'needs_guardian';
  end if;
  return new;
end $$;
revoke execute on function public.guard_new_profile() from public, anon, authenticated;
drop trigger if exists guard_new_profile on public.profiles;
create trigger guard_new_profile before insert on public.profiles
  for each row execute function public.guard_new_profile();

-- ولا يُغيَّر العمر بعد التسجيل إلى ما دون 13، ولا يُمحى. (من كان عمره المسجّل دون 13 من قبل يعدّل اسمه وبلده كما كان)
create or replace function public.guard_profile_age() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'learner' and new.age is distinct from old.age
     and (new.age is null or new.age < public.child_age_limit()) then
    raise exception 'needs_guardian';
  end if;
  return new;
end $$;
revoke execute on function public.guard_profile_age() from public, anon, authenticated;
drop trigger if exists guard_profile_age on public.profiles;
create trigger guard_profile_age before update on public.profiles
  for each row execute function public.guard_profile_age();

-- طلب التطوّع بالصوت فيه اسم وبريد وهاتف وفيديو، فلا يرسله من هو دون 13 بنفسه. (لا يمسّ الطلبات القائمة)
do $$ begin
  if to_regclass('public.reader_applications') is not null then
    alter table public.reader_applications drop constraint if exists reader_applications_min_age;
    alter table public.reader_applications add constraint reader_applications_min_age check (age >= 13) not valid;
  end if;
end $$;

-- ========== 2) موافقة وليّ الأمر على ملف الطفل ==========
-- علامة في مربع لا تكفي. يشترط الخادم اجتماع ما يلي قبل أن يُخزَّن أي شيء عن الطفل:
--   أ) حساب وليّ أمر ببريد مؤكَّد، مفتوح من البريد نفسه لا باسم المستخدم.
--   ب) دخول جديد برابط وصل إلى البريد خلال آخر 15 دقيقة (من سجل الدخول داخل رمز الجلسة amr، لا من الجهاز).
--      فمن يفتح جهاز وليّ الأمر دون بريده لا يستطيع الموافقة بدلاً منه.
--   ج) إقرار مكتوب: صلة القرابة، والاسم الكامل لمن وافق، ونسخة نص الموافقة.
-- هذا يثبت أن صاحب البريد هو من وافق، ولا يثبت القرابة ولا الهوية الرسمية. كفايته قانوناً يقررها مختص.
alter table public.children add column if not exists consent_at timestamptz;
alter table public.children add column if not exists consent_version text check (char_length(consent_version) <= 20);
alter table public.children add column if not exists consent_relation text check (consent_relation in ('father','mother','guardian'));
alter table public.children add column if not exists consent_signer text check (char_length(consent_signer) <= 80);
alter table public.children add column if not exists consent_method text check (consent_method in ('email_link'));

-- آخر مرة دخل فيها صاحب الجلسة برابط بريده
create or replace function public.last_email_login() returns timestamptz
language sql stable set search_path = '' as $$
  select max(to_timestamp((x->>'timestamp')::double precision))
  from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr') = 'array' then auth.jwt()->'amr' else '[]'::jsonb end) x
  where jsonb_typeof(x) = 'object' and x->>'method' in ('otp','magiclink') $$;
revoke execute on function public.last_email_login() from public, anon, authenticated;

create or replace function public.require_child_consent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if not exists (select 1 from public.profiles p where p.id = new.parent_id and p.role = 'parent') then raise exception 'not_parent'; end if;
    if coalesce(new.consent_version, '') = '' or new.consent_relation is null
       or char_length(trim(coalesce(new.consent_signer, ''))) < 5 then raise exception 'consent_required'; end if;
    if auth.uid() is distinct from new.parent_id
       or not exists (select 1 from auth.users u where u.id = new.parent_id and u.email is not null and u.email_confirmed_at is not null) then
      raise exception 'guardian_email_required';
    end if;
    if coalesce(public.last_email_login(), '-infinity') < now() - interval '15 minutes' then raise exception 'fresh_login_required'; end if;
    new.consent_signer := trim(new.consent_signer); new.consent_method := 'email_link';
    new.consent_at := now();                    -- وقت الخادم لا وقت الجهاز
  else                                          -- سجل الموافقة لا يُعدَّل، ويُسحب بحذف الملف
    new.consent_at := old.consent_at; new.consent_version := old.consent_version; new.parent_id := old.parent_id;
    new.consent_relation := old.consent_relation; new.consent_signer := old.consent_signer; new.consent_method := old.consent_method;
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
  -- الفكرة تبقى بلا صاحب: يُمحى الاسم والبريد المكتوبان معها
  update public.ideas set user_id = null, name = null, email = null where user_id = me or user_id = any(devs)
    or (em is not null and lower(email) = lower(em));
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

-- فحص بعد التشغيل (لا يكتب شيئاً): يجب أن تظهر 5 أسطر
select tgname as installed from pg_trigger where tgname in ('refuse_child_signup', 'guard_new_profile', 'guard_profile_age', 'require_child_consent') and not tgisinternal
union all select proname from pg_proc where proname = 'delete_my_account';

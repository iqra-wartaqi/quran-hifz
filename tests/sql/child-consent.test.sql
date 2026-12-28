-- يُشغَّل بعد كل ملفات supabase/ على قاعدة محلية فارغة (tests/sql/run.sh). كل الأسماء والأعمار مختلقة.
\set ON_ERROR_STOP 1
create function pg_temp.dev() returns uuid language sql as $$ insert into auth.users(is_anonymous) values (true) returning id $$;
create function pg_temp.be(u uuid) returns void language sql as $$ select set_config('test.uid', coalesce(u::text, ''), false) $$;
create function pg_temp.fails(q text, want text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm like '%' || want || '%' then raise notice 'ok   refused (%): %', want, left(q, 70); return; end if;
    raise exception 'wrong error: % (wanted %)', sqlerrm, want; end;
  raise exception 'should have failed (%): %', want, q;
end $$;
create function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', m; end if; raise notice 'ok   %', m; end $$;

create temp table t(k text primary key, id uuid); grant all on t to authenticated;
insert into t select x, pg_temp.dev() from unnest(array['d1','d2','d3','d4','d5']) x;

-- 1) اسم مستخدم
select pg_temp.be((select id from t where k='d1'));
select pg_temp.fails($$select public.pin_register('kid_nine','482913','تجربة','الإمارات',9,'learner')$$, 'needs_guardian');
select pg_temp.fails($$select public.pin_register('kid_noage','482913','تجربة','الإمارات',null,'learner')$$, 'needs_guardian');
select pg_temp.ok(not exists(select 1 from public.profiles), 'لم يُخزَّن شيء عن الطفل');
create temp table rc as select public.pin_register('teen_one','482913','تجربة','الإمارات',14,'learner') as c;
select pg_temp.ok((select length(c) from rc) = 12, 'حساب 14 سنة يُنشأ');
select pg_temp.be((select id from t where k='d2'));
select pg_temp.ok((public.pin_login('teen_one','482913')->>'ok')::boolean, 'الدخول من جهاز ثانٍ');
select pg_temp.ok(public.acct() = (select id from t where k='d1'), 'الجهاز الثاني مربوط بالحساب');

-- 2) البريد
select pg_temp.fails($$insert into auth.users(email, raw_user_meta_data) values ('a@example.test','{"name":"x","role":"learner","age":10}')$$, 'needs_guardian');
select pg_temp.fails($$insert into auth.users(email, raw_user_meta_data) values ('b@example.test','{"name":"x","role":"learner"}')$$, 'needs_guardian');
select pg_temp.fails($$insert into auth.users(email) values ('c@example.test')$$, 'needs_guardian');
insert into auth.users(email, raw_user_meta_data, email_confirmed_at) values ('p@example.test','{"name":"وليّ أمر تجربة","role":"parent"}', now()),
  ('l@example.test','{"name":"متعلّم تجربة","role":"learner","age":20}', now());
insert into t select 'parent', id from auth.users where email='p@example.test';
insert into t select 'learner', id from auth.users where email='l@example.test';
select pg_temp.ok((select count(*) from public.profiles where email is not null) = 2, 'حسابا البريد أُنشئا');

-- 3) ملف الطفل: بصلاحية المستخدم نفسها وبقواعد RLS
set role authenticated;
select set_config('test.uid', (select id::text from t where k='parent'), false);
create function pg_temp.child(cols text, vals text, want text, note text) returns void language plpgsql as $$
begin
  begin execute format('insert into public.children(name, age%s) values (''طفل تجربة'', 8%s)', cols, vals);
  exception when others then if sqlerrm like '%'||want||'%' then raise notice 'ok   %', note; return; end if; raise; end;
  raise exception 'should have failed: %', note; end $$;
create function pg_temp.login(mins int, meth text) returns void language sql as $$
  select set_config('test.jwt', jsonb_build_object('amr', jsonb_build_array(jsonb_build_object('method', meth, 'timestamp', extract(epoch from now() - make_interval(mins => mins))::bigint)))::text, false) $$;
select pg_temp.login(1, 'otp');
select pg_temp.child('', '', 'consent_required', 'ملف بلا موافقة مرفوض');
select pg_temp.child(', consent_version', ', ''2026-12b''', 'consent_required', 'علامة موافقة وحدها لا تكفي');
select pg_temp.child(', consent_version, consent_relation, consent_signer', ', ''v'', ''father'', ''أ''', 'consent_required', 'بلا اسم كامل للموافق مرفوض');
select set_config('test.jwt', '', false);
select pg_temp.child(', consent_version, consent_relation, consent_signer', ', ''v'', ''father'', ''وليّ أمر تجربة''', 'fresh_login_required', 'بلا دخول جديد من البريد مرفوض');
select pg_temp.login(40, 'otp');
select pg_temp.child(', consent_version, consent_relation, consent_signer', ', ''v'', ''father'', ''وليّ أمر تجربة''', 'fresh_login_required', 'دخول قديم من البريد مرفوض');
select pg_temp.login(1, 'anonymous');
select pg_temp.child(', consent_version, consent_relation, consent_signer', ', ''v'', ''father'', ''وليّ أمر تجربة''', 'fresh_login_required', 'جلسة جهاز مجهول لا تكفي');
select pg_temp.login(1, 'otp');
do $$ begin if exists(select 1 from public.children) then raise exception 'خُزّن شيء قبل الموافقة'; end if; raise notice 'ok   لم يُخزَّن شيء عن الطفل قبل اكتمال الموافقة'; end $$;
insert into public.children(name, age, consent_version, consent_relation, consent_signer, consent_at) values ('طفل تجربة', 8, '2026-12b', 'father', 'وليّ أمر تجربة', '2001-01-01');
insert into public.progress(profile, state) select id::text, '{"ay":{}}' from public.children;
do $$ begin if not (select consent_at > now() - interval '1 minute' from public.children) then raise exception 'وقت الموافقة يجب أن يكون وقت الخادم'; end if; raise notice 'ok   وقت الموافقة من الخادم'; end $$;
update public.children set consent_version = 'x', consent_signer = 'شخص آخر', name = 'طفل تجربة 2';
do $$ begin if (select consent_version || consent_signer || consent_method from public.children) <> '2026-12bوليّ أمر تجربةemail_link' then raise exception 'الموافقة تغيّرت'; end if; raise notice 'ok   سجل الموافقة لا يُعدَّل'; end $$;
select set_config('test.uid', (select id::text from t where k='learner'), false);
do $$ begin if exists(select 1 from public.children) or exists(select 1 from public.progress) then raise exception 'تسرّب بين الحسابات'; end if; raise notice 'ok   حساب آخر لا يرى الطفل ولا تقدّمه'; end $$;
do $$ begin insert into public.children(name, age, consent_version) values ('س', 8, 'v'); raise exception 'should have failed';
  exception when others then if sqlerrm not like '%not_parent%' then raise; end if; raise notice 'ok   المتعلّم لا يضيف ملف طفل'; end $$;

-- 4) سعة التقدّم: حافظ للقرآن كاملاً بسجل مفصّل
insert into public.progress(profile, state) select '', jsonb_build_object('ay', jsonb_object_agg('s:' || i,
  jsonb_build_object('b',6,'due',20800,'err',3,'mem',1,'lg',20790,'at',1798000000000,'cd','[20700,20750,20790]'::jsonb,'no',12,'we','{"0":[1,20700],"3":[2,20710]}'::jsonb,'ev','voice','f1',20600)))
  from generate_series(1, 6236) i;
do $$ declare n int; begin select octet_length(state::text) into n from public.progress where profile=''; raise notice 'ok   حُفظ سجل 6236 آية: % بايت', n; end $$;
do $$ begin update public.progress set state = jsonb_build_object('x', repeat('ا', 2000000)) where profile=''; raise exception 'should have failed';
  exception when check_violation then raise notice 'ok   سجل ضخم مرفوض'; end $$;
reset role;

-- 5) حذف الحساب
select pg_temp.be((select id from t where k='d2'));
select pg_temp.ok(public.delete_my_account('000000')->>'err' = 'bad', 'الحذف برمز خاطئ مرفوض');
select pg_temp.ok(exists(select 1 from public.profiles where username='teen_one'), 'الحساب باقٍ بعد الرمز الخاطئ');
insert into public.progress(owner_id, profile, state) values ((select id from t where k='d1'), '', '{}');
select pg_temp.ok((public.delete_my_account('482913')->>'ok')::boolean, 'الحذف بالرمز الصحيح من جهاز مربوط');
select pg_temp.ok(not exists(select 1 from public.profiles where username='teen_one') and not exists(select 1 from public.pin_logins)
  and not exists(select 1 from public.device_links) and not exists(select 1 from public.progress where owner_id=(select id from t where k='d1'))
  and not exists(select 1 from auth.users where id in (select id from t where k in ('d1','d2'))), 'لم يبق شيء من الحساب المحذوف');
select pg_temp.ok((select count(*) from public.profiles) = 2 and (select count(*) from public.children) = 1, 'الحسابات الأخرى لم تُمسّ');
select pg_temp.be((select id from t where k='parent'));
select pg_temp.ok((public.delete_my_account()->>'ok')::boolean, 'وليّ الأمر يحذف حسابه');
select pg_temp.ok(not exists(select 1 from public.children) and not exists(select 1 from public.progress where owner_id=(select id from t where k='parent')), 'حُذف ملف الطفل وتقدّمه معه');
select pg_temp.be(null);
select pg_temp.fails($$select public.delete_my_account()$$, 'not_signed_in');
do $$ begin if has_function_privilege('anon','public.delete_my_account(text)','execute') then raise exception 'anon يستطيع الحذف'; end if; raise notice 'ok   الزائر لا يستدعي دالة الحذف'; end $$;

-- 5ب) العمر لا يُنزَّل بعد التسجيل، والفكرة المرسلة بالبريد نفسه تُمحى هويتها عند الحذف، والتطوّع من 13
select pg_temp.be((select id from t where k='learner'));
set role authenticated;
select pg_temp.fails($$update public.profiles set age = 9$$, 'needs_guardian');
select pg_temp.fails($$update public.profiles set age = null$$, 'needs_guardian');
update public.profiles set name = 'اسم جديد', age = 20;
reset role;
select pg_temp.ok((select age from public.profiles where id=(select id from t where k='learner')) = 20, 'تعديل صحيح للعمر والاسم يعمل');
do $$ begin insert into public.reader_applications(name,email,country,gender,age,guardian_ok,memorized,consent_publish,consent_contact,consent_data) values ('طفل تجربة','k@example.test','الإمارات','m',11,true,'all',true,true,true); raise exception 'should have failed'; exception when check_violation then raise notice 'ok   طلب تطوّع من هو دون 13 مرفوض'; end $$;

-- 6) فصل الأدوار: المتعلّم لا يرقّي نفسه إلى إدارة الطلبات، ولا يقرأ قائمة المديرين
select pg_temp.be((select id from t where k='learner'));
select pg_temp.ok(not public.is_reader_admin(), 'حساب عادي ليس مديراً');
set role authenticated;
do $$ begin insert into public.reader_admins(email) values ('l@example.test'); raise exception 'should have failed'; exception when insufficient_privilege then raise notice 'ok   لا أحد يضيف نفسه مديراً'; end $$;
do $$ begin perform 1 from public.reader_admins; raise exception 'should have failed'; exception when insufficient_privilege then raise notice 'ok   قائمة المديرين لا تُقرأ من الموقع'; end $$;
reset role;
insert into public.reader_admins(email) values ('l@example.test');
select pg_temp.ok(public.is_reader_admin(), 'المدير يُضاف من لوحة قاعدة البيانات وحدها');

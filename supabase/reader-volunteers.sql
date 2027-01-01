-- طلبات القرّاء المتطوعين («هل أنت قارئ متقن؟»)، 2026-12-13.
-- يُشغَّل مرة واحدة في SQL Editor. آمن لإعادة التشغيل.
--
-- الفكرة:
--   * الزائر يرسل طلبه عبر الدالة reader_apply فقط (لا يكتب في الجدول مباشرة)، فتتحقّق من الحقول
--     والموافقات والحدود اليومية، وتُرجع له «مفتاح رفع» سرياً واحداً.
--   * بهذا المفتاح وحده يرفع فيديو واحداً (أو تسجيلاً صوتياً) إلى المخزن الخاص reader-videos،
--     خلال ساعتين من إرسال الطلب، ولا يستطيع رفع غيره ولا قراءة شيء.
--   * لا يقرأ الطلبات ولا يشاهد الفيديو ولا يعدّل ولا يحذف إلا صاحب الموقع (بريده في reader_admins
--     بعد تأكيده بالدخول برابط البريد)، من صفحة admin.html.
--   * الحذف من صفحة الإدارة: نهائي، للسجل والفيديو معاً.

-- ========== من يدير الطلبات ==========
create table if not exists public.reader_admins(email text primary key);
alter table public.reader_admins enable row level security;
revoke all on public.reader_admins from anon, authenticated;
-- بريد المدير لا يُكتب في هذا المستودع لأنه عام. أضفه مرة واحدة من SQL Editor بعد تشغيل الملف:
--   insert into public.reader_admins(email) values ('<بريد المدير>') on conflict do nothing;
-- (قاعدة الموقع القائمة فيها البريد من قبل، فلا تحتاج شيئاً)

create or replace function public.is_reader_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from auth.users u join public.reader_admins a on lower(u.email) = lower(a.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;
revoke all on function public.is_reader_admin() from public;
grant execute on function public.is_reader_admin() to anon, authenticated;

-- ========== الطلبات ==========
create table if not exists public.reader_applications(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 120 and email like '%_@_%._%'),
  phone text check (char_length(phone) <= 30),
  country text not null check (char_length(country) between 2 and 60),
  gender text not null check (gender in ('m', 'f')),
  age int not null check (age between 10 and 100),
  guardian_ok boolean not null default false,       -- لمن دون 18: وليّ الأمر موافق
  memorized text not null check (memorized in ('all', '15+', '5-15', '<5')),
  ijaza boolean not null default false,
  riwaya text check (char_length(riwaya) <= 80),      -- رواية الإجازة
  ijaza_from text check (char_length(ijaza_from) <= 120),
  surahs text check (char_length(surahs) <= 300),     -- سور يحب تسجيلها
  about text check (char_length(about) <= 1000),
  audio_only boolean not null default false,          -- تسجيل صوتي بلا صورة
  consent_publish boolean not null check (consent_publish),
  consent_contact boolean not null check (consent_contact),
  consent_data boolean not null check (consent_data),
  upload_key uuid not null default gen_random_uuid() unique,
  video_path text,
  video_bytes int,
  video_secs int,
  video_deleted_at timestamptz,
  status text not null default 'new' check (status in ('new', 'review', 'accepted', 'rejected')),
  admin_note text check (char_length(admin_note) <= 2000),
  decided_at timestamptz,
  ip_hash text,
  user_id uuid default auth.uid()
);
create index if not exists reader_applications_created on public.reader_applications(created_at desc);
create index if not exists reader_applications_email on public.reader_applications(lower(email), created_at);
alter table public.reader_applications enable row level security;
revoke all on public.reader_applications from anon, authenticated;
grant select, delete on public.reader_applications to authenticated;
grant update (status, admin_note, video_path, video_deleted_at) on public.reader_applications to authenticated;

drop policy if exists "admin reads applications" on public.reader_applications;
create policy "admin reads applications" on public.reader_applications for select to authenticated
  using ((select public.is_reader_admin()));
drop policy if exists "admin updates applications" on public.reader_applications;
create policy "admin updates applications" on public.reader_applications for update to authenticated
  using ((select public.is_reader_admin())) with check ((select public.is_reader_admin()));
drop policy if exists "admin deletes applications" on public.reader_applications;
create policy "admin deletes applications" on public.reader_applications for delete to authenticated
  using ((select public.is_reader_admin()));

-- تاريخ البتّ: يُسجَّل عند القبول أو الرفض (ومنه تُحسب مدة الحذف التلقائي)
create or replace function public.reader_decided() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    new.decided_at := case when new.status in ('accepted', 'rejected') then now() else null end;
  end if;
  return new;
end $$;
drop trigger if exists reader_decided on public.reader_applications;
create trigger reader_decided before update on public.reader_applications
  for each row execute function public.reader_decided();

-- ========== إرسال الطلب (للجميع) ==========
-- الحدود: طلبان لكل بريد في 24 ساعة، و3 لكل عنوان IP، و30 للموقع كله.
create or replace function public.reader_apply(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  em text := lower(btrim(p->>'email'));
  ip text := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1);
  ih text := case when btrim(ip) = '' then null else md5('qa-reader:' || btrim(ip)) end;
  k uuid;
begin
  if (select count(*) from public.reader_applications where created_at > now() - interval '24 hours') >= 30 then
    raise exception 'daily_full';
  end if;
  if (select count(*) from public.reader_applications where lower(email) = em and created_at > now() - interval '24 hours') >= 2 then
    raise exception 'too_many';
  end if;
  if ih is not null and (select count(*) from public.reader_applications where ip_hash = ih and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'too_many';
  end if;
  if coalesce((p->>'age')::int, 0) < 18 and not coalesce((p->>'guardian_ok')::boolean, false) then
    raise exception 'guardian';
  end if;
  insert into public.reader_applications(name, email, phone, country, gender, age, guardian_ok, memorized, ijaza, riwaya,
      ijaza_from, surahs, about, audio_only, consent_publish, consent_contact, consent_data, ip_hash)
    values (btrim(p->>'name'), em, nullif(btrim(p->>'phone'), ''), btrim(p->>'country'), p->>'gender', (p->>'age')::int,
      coalesce((p->>'guardian_ok')::boolean, false), p->>'memorized', coalesce((p->>'ijaza')::boolean, false),
      nullif(btrim(p->>'riwaya'), ''), nullif(btrim(p->>'ijaza_from'), ''), nullif(btrim(p->>'surahs'), ''),
      nullif(btrim(p->>'about'), ''), coalesce((p->>'audio_only')::boolean, false),
      coalesce((p->>'consent_publish')::boolean, false), coalesce((p->>'consent_contact')::boolean, false),
      coalesce((p->>'consent_data')::boolean, false), ih)
    returning upload_key into k;
  return k;
end $$;
revoke all on function public.reader_apply(jsonb) from public;
grant execute on function public.reader_apply(jsonb) to anon, authenticated;

-- هل يُسمح برفع هذا الملف؟ المجلد = مفتاح رفع لطلب بلا فيديو بعد، عمره أقل من ساعتين، ولا ملف فيه
create or replace function public.reader_upload_ok(obj text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from public.reader_applications a
    where a.upload_key::text = split_part(obj, '/', 1) and a.video_path is null
      and a.created_at > now() - interval '2 hours')
  and not exists(
    select 1 from storage.objects o
    where o.bucket_id = 'reader-videos' and split_part(o.name, '/', 1) = split_part(obj, '/', 1))
$$;
revoke all on function public.reader_upload_ok(text) from public;
grant execute on function public.reader_upload_ok(text) to anon, authenticated;

-- بعد نجاح الرفع: يُسجَّل مسار الفيديو في الطلب
create or replace function public.reader_video_done(k uuid, secs int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o record;
begin
  select name, (metadata->>'size')::int as sz into o from storage.objects
    where bucket_id = 'reader-videos' and split_part(name, '/', 1) = k::text limit 1;
  if o.name is null then return false; end if;
  update public.reader_applications set video_path = o.name, video_bytes = o.sz, video_secs = least(greatest(secs, 0), 600)
    where upload_key = k and video_path is null;
  return found;
end $$;
revoke all on function public.reader_video_done(uuid, int) from public;
grant execute on function public.reader_video_done(uuid, int) to anon, authenticated;

-- ========== مخزن الفيديو (خاص) ==========
-- 25 ميغابايت للملف (نحو 90 ثانية بجودة متوسطة)، فيديو أو صوت فقط.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('reader-videos', 'reader-videos', false, 26214400,
  array['video/webm', 'video/mp4', 'video/quicktime', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/x-m4a'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "reader video upload" on storage.objects;
create policy "reader video upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'reader-videos' and public.reader_upload_ok(name));
drop policy if exists "reader video admin read" on storage.objects;
create policy "reader video admin read" on storage.objects for select to authenticated
  using (bucket_id = 'reader-videos' and (select public.is_reader_admin()));
drop policy if exists "reader video admin delete" on storage.objects;
create policy "reader video admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'reader-videos' and (select public.is_reader_admin()));

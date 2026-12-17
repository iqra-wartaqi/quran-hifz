-- عدّاد زوّار الموقع («اقرأ وارتقِ»).
-- يُشغَّل مرة واحدة في SQL Editor.
-- يُعدّ كل جهاز مرة واحدة: المتصفح يولّد رقماً عشوائياً (uuid) ويحفظه عنده،
-- ولا يُحفظ على الخادم إلا هذا الرقم وتاريخ أول زيارة. لا اسم ولا بريد ولا عنوان IP.
create table if not exists public.site_visitors (
  id uuid primary key,
  first_seen date not null default current_date
);
alter table public.site_visitors enable row level security;
revoke all on public.site_visitors from anon, authenticated;

-- تسجّل الجهاز (إن أُعطي رقمه ولم يُسجَّل من قبل) وتعيد عدد الزوّار.
-- بلا رقم: تعيد العدد فقط.
create or replace function public.visitor_count(p_id uuid default null)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_id is not null then
    insert into public.site_visitors (id) values (p_id) on conflict (id) do nothing;
  end if;
  return (select count(*) from public.site_visitors);
end;
$$;

revoke all on function public.visitor_count(uuid) from public;
grant execute on function public.visitor_count(uuid) to anon, authenticated;

-- تجربة: يجب أن تُظهر 0 (أو العدد الحالي)
select public.visitor_count();

-- لصاحب الموقع لاحقاً: الزوّار الجدد في كل يوم
-- select first_seen, count(*) from public.site_visitors group by 1 order by 1 desc;

-- نبضة إبقاء المشروع نشطاً (Supabase المجاني يتوقف بعد 7 أيام بلا نشاط).
-- يُشغَّل مرة واحدة في SQL Editor. لا يكشف أي بيانات مستخدمين:
-- جدول بسطر واحد فيه وقت آخر نبضة، ودالة تحدّثه وتعيد الوقت.
create table if not exists public.keepalive (
  id int primary key default 1 check (id = 1),
  pinged_at timestamptz not null default now(),
  pings bigint not null default 0
);
insert into public.keepalive (id) values (1) on conflict (id) do nothing;
alter table public.keepalive enable row level security;
revoke all on public.keepalive from anon, authenticated;

create or replace function public.keepalive_ping()
returns timestamptz
language sql
security definer
set search_path = public
as $$
  update public.keepalive
     set pinged_at = now(), pings = pings + 1
   where id = 1
  returning pinged_at;
$$;

revoke all on function public.keepalive_ping() from public;
grant execute on function public.keepalive_ping() to anon, authenticated;

-- تجربة: يجب أن تُظهر الوقت الحالي
select public.keepalive_ping();

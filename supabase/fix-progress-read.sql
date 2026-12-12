-- إصلاح (2026-12-12): قراءة جدول التقدّم كانت تفشل بـ «permission denied for table parent_links»
-- لأن قاعدة «وليّ الأمر يقرأ تقدّم ابنه» تقرأ parent_links بصلاحية المستخدم.
-- الحل: يقرأ كل مستخدم روابطه هو فقط من parent_links (بقاعدة RLS)، فلا يفشل الاستعلام. لا يكشف شيئاً جديداً:
-- الدالة my_links تعرض هذه الروابط نفسها من قبل.
drop policy if exists "own links read" on public.parent_links;
create policy "own links read" on public.parent_links for select to authenticated
  using ((select public.acct()) in (parent_id, child_id));
grant select on public.parent_links to authenticated;

-- للتشخيص: صاحب الدالة وهل هي security definer، والقواعد على progress
select p.proname, p.prosecdef as definer, pg_get_userbyid(p.proowner) as owner
from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('is_my_linked_child', 'acct');

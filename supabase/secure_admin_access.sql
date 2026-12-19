-- تقييد بيانات الإدارة بالمستخدمين المسجّلين دخولهم.
-- تحذير: لا تُنفّذ هذا الملف قبل:
--   1) إنشاء حسابات الإدارة في Supabase (Authentication > Users)
--   2) نشر الواجهة مع المتغير VITE_REQUIRE_LOGIN=true
-- وإلا ستتوقف لوحة الإدارة عن عرض الإفادات والمعاملات.
-- صفحات الموظف العامة (روابط الإفادة ونموذج 18) لا تتأثر لأنها تعمل عبر دوال security definer.

-- الإفادات الإلكترونية
drop policy if exists "electronic statements admin access" on public.electronic_statements;
create policy "electronic statements admin access"
on public.electronic_statements
for all
to authenticated
using (true)
with check (true);
revoke all on table public.electronic_statements from anon;

-- المعاملات (نموذج 18)
drop policy if exists "response transactions admin access" on public.response_transactions;
create policy "response transactions admin access"
on public.response_transactions
for all
to authenticated
using (true)
with check (true);
revoke all on table public.response_transactions from anon;
grant select, insert, update on public.response_transactions to authenticated;

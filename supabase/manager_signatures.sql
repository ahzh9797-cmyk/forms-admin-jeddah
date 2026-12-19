-- توقيع مدير المدرسة المعتمد في نظام النماذج: يُحفظ مرة واحدة ويُستدعى بالرقم السري.
-- طُبِّق على قاعدة النماذج (مشروع «دليل مدارس جدة» في Lovable، btlbakqjpdrzdphtsara) بتاريخ 19-12-2026.
-- لم يُسجَّل في ترحيلات Drizzle لذلك المشروع، فلا تُضِف له ملف ترحيل.
-- آمن لإعادة التنفيذ، ولا يعدّل أي جدول أو دالة قائمة.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.form_manager_signatures (
  id uuid primary key default gen_random_uuid(),
  manager_name text not null,
  school text,
  pin_hash text not null,          -- الرقم السري مشفّر (bcrypt)، لا يُحفظ نصًا
  signature text not null,         -- صورة التوقيع PNG بصيغة data URL أو base64
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- لا وصول مباشر للجدول من الواجهة؛ الوصول عبر الدالتين أدناه فقط
alter table public.form_manager_signatures enable row level security;
revoke all on table public.form_manager_signatures from anon, authenticated;

-- مدراء نظام النماذج المخوّلون بتسجيل التوقيعات (قاعدة البيانات مشتركة مع منصات أخرى،
-- فلا يكفي أن يكون المستخدم مسجّل الدخول). يُضاف المدير يدويًا:
--   insert into public.form_admins (user_id) select id from auth.users where email = '...';
create table if not exists public.form_admins (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);
alter table public.form_admins enable row level security;
revoke all on table public.form_admins from anon, authenticated;

-- سجل المحاولات الخاطئة للحد من تخمين الأرقام السرية
create table if not exists public.form_signature_attempts (
  id bigserial primary key,
  attempted_at timestamptz not null default now()
);
alter table public.form_signature_attempts enable row level security;
revoke all on table public.form_signature_attempts from anon, authenticated;

-- استدعاء التوقيع بالرقم السري (متاح للواجهة)
-- يتوقف الاستدعاء 5 دقائق إذا تجاوزت المحاولات الخاطئة 10 خلال 5 دقائق
create or replace function public.get_form_manager_signature(p_pin text)
returns table (manager_name text, signature text)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_pin is null or length(trim(p_pin)) < 6 then
    return;
  end if;
  if (select count(*) from public.form_signature_attempts
      where attempted_at > now() - interval '5 minutes') >= 10 then
    raise exception 'تجاوزت عدد المحاولات المسموح. حاول بعد 5 دقائق';
  end if;

  return query
    select s.manager_name, s.signature
    from public.form_manager_signatures s
    where s.active and s.pin_hash = extensions.crypt(trim(p_pin), s.pin_hash)
    limit 1;

  if not found then
    insert into public.form_signature_attempts default values;
    delete from public.form_signature_attempts where attempted_at < now() - interval '1 day';
  end if;
end;
$$;

-- تسجيل توقيع معتمد أو استبداله (للمستخدم الإداري المسجّل دخوله فقط)
create or replace function public.set_form_manager_signature(
  p_manager_name text,
  p_school text,
  p_pin text,
  p_signature text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null
     or not exists (select 1 from public.form_admins a where a.user_id = auth.uid()) then
    raise exception 'هذا الإجراء لمدراء نظام النماذج فقط';
  end if;
  if p_pin is null or trim(p_pin) !~ '^[0-9]{6,}$' then
    raise exception 'الرقم السري يجب أن يكون 6 أرقام على الأقل';
  end if;
  if coalesce(trim(p_manager_name), '') = '' or coalesce(p_signature, '') = '' then
    raise exception 'اسم المدير والتوقيع مطلوبان';
  end if;
  -- الرقم السري يجب أن يدل على مدير واحد فقط
  if exists (
    select 1 from public.form_manager_signatures s
    where s.active and s.pin_hash = extensions.crypt(trim(p_pin), s.pin_hash)
      and s.manager_name <> trim(p_manager_name)
  ) then
    raise exception 'هذا الرقم السري مستخدم لمدير آخر، اختر رقمًا مختلفًا';
  end if;

  update public.form_manager_signatures
     set active = false, updated_at = now()
   where active and manager_name = trim(p_manager_name)
     and coalesce(school, '') = coalesce(trim(p_school), '');

  insert into public.form_manager_signatures (manager_name, school, pin_hash, signature, created_by)
  values (trim(p_manager_name), nullif(trim(p_school), ''), extensions.crypt(trim(p_pin), extensions.gen_salt('bf')), p_signature, auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.get_form_manager_signature(text) from public;
revoke all on function public.set_form_manager_signature(text, text, text, text) from public;
grant execute on function public.get_form_manager_signature(text) to anon, authenticated;
grant execute on function public.set_form_manager_signature(text, text, text, text) to authenticated;
-- Supabase يمنح anon تنفيذ الدوال الجديدة تلقائيًا؛ التسجيل للمدراء فقط
revoke execute on function public.set_form_manager_signature(text, text, text, text) from anon;

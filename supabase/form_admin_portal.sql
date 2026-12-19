-- بوابة مدير نظام النماذج: دخول بالرقم السري فقط (مثل بوابة المدير في منظومة المساءلات).
-- تُستخدم لصفحة «توقيع المدير المعتمد». الرقم السري مشفّر (bcrypt)، وقفل 5 دقائق بعد 5 محاولات خاطئة، وجلسة ساعتان.
-- طُبِّق على قاعدة النماذج (مشروع «دليل مدارس جدة» في Lovable). غير مسجّل في ترحيلات Drizzle لذلك المشروع.
-- إضافة مدير (من محرر SQL فقط):  select public.form_portal_add_admin('اسم المدير', 'الرقم السري');

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.form_portal_admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.form_portal_sessions (
  token text primary key,
  admin_id uuid not null references public.form_portal_admins(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists public.form_portal_attempts (
  id bigserial primary key,
  attempted_at timestamptz not null default now()
);

alter table public.form_portal_admins enable row level security;
alter table public.form_portal_sessions enable row level security;
alter table public.form_portal_attempts enable row level security;
revoke all on table public.form_portal_admins, public.form_portal_sessions, public.form_portal_attempts from anon, authenticated;

-- مدير البوابة صاحب الجلسة الصالحة، أو null
create or replace function public.form_portal_admin_of(p_token text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.admin_id
  from public.form_portal_sessions s
  join public.form_portal_admins a on a.id = s.admin_id and a.active
  where s.token = p_token and s.expires_at > now();
$$;

-- إضافة مدير بوابة (لمالك قاعدة البيانات فقط، لا تُتاح للواجهة)
create or replace function public.form_portal_add_admin(p_name text, p_pin text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare v_id uuid;
begin
  if coalesce(trim(p_name), '') = '' then raise exception 'اسم المدير مطلوب'; end if;
  if p_pin is null or trim(p_pin) !~ '^[0-9]{6,}$' then raise exception 'الرقم السري 6 أرقام على الأقل'; end if;
  insert into public.form_portal_admins (name, pin_hash)
  values (trim(p_name), extensions.crypt(trim(p_pin), extensions.gen_salt('bf')))
  returning id into v_id;
  return v_id;
end;
$$;

-- الدخول بالرقم السري
create or replace function public.form_portal_login(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin public.form_portal_admins%rowtype;
  v_token text;
  v_expires timestamptz := now() + interval '2 hours';
begin
  if (select count(*) from public.form_portal_attempts where attempted_at > now() - interval '5 minutes') >= 5 then
    raise exception 'تجاوزت عدد المحاولات المسموح. حاول بعد 5 دقائق';
  end if;

  select * into v_admin from public.form_portal_admins a
  where a.active and p_pin is not null and a.pin_hash = extensions.crypt(trim(p_pin), a.pin_hash)
  limit 1;

  if not found then
    insert into public.form_portal_attempts default values;
    delete from public.form_portal_attempts where attempted_at < now() - interval '1 day';
    return null;
  end if;

  delete from public.form_portal_sessions where expires_at < now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.form_portal_sessions (token, admin_id, expires_at) values (v_token, v_admin.id, v_expires);
  return jsonb_build_object('token', v_token, 'name', v_admin.name, 'expires_at', v_expires);
end;
$$;

-- التحقق من الجلسة
create or replace function public.form_portal_check(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('name', a.name, 'expires_at', s.expires_at)
  from public.form_portal_sessions s
  join public.form_portal_admins a on a.id = s.admin_id and a.active
  where s.token = p_token and s.expires_at > now();
$$;

-- الخروج
create or replace function public.form_portal_logout(p_token text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.form_portal_sessions where token = p_token;
$$;

-- تغيير الرقم السري لمدير البوابة
create or replace function public.form_portal_change_pin(p_token text, p_old_pin text, p_new_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare v_admin uuid := public.form_portal_admin_of(p_token);
begin
  if v_admin is null then raise exception 'انتهت الجلسة، ادخل مرة أخرى'; end if;
  if p_new_pin is null or trim(p_new_pin) !~ '^[0-9]{6,}$' then raise exception 'الرقم السري الجديد 6 أرقام على الأقل'; end if;
  if not exists (select 1 from public.form_portal_admins where id = v_admin and pin_hash = extensions.crypt(trim(p_old_pin), pin_hash)) then
    raise exception 'الرقم السري الحالي غير صحيح';
  end if;
  update public.form_portal_admins
     set pin_hash = extensions.crypt(trim(p_new_pin), extensions.gen_salt('bf')), updated_at = now()
   where id = v_admin;
  delete from public.form_portal_sessions where admin_id = v_admin and token <> p_token;
  return true;
end;
$$;

-- تسجيل توقيع مدير مدرسة معتمد من البوابة
create or replace function public.form_portal_set_signature(
  p_token text, p_manager_name text, p_school text, p_pin text, p_signature text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare v_id uuid;
begin
  if public.form_portal_admin_of(p_token) is null then raise exception 'انتهت الجلسة، ادخل مرة أخرى'; end if;
  if p_pin is null or trim(p_pin) !~ '^[0-9]{6,}$' then raise exception 'الرقم السري 6 أرقام على الأقل'; end if;
  if coalesce(trim(p_manager_name), '') = '' or coalesce(p_signature, '') = '' then raise exception 'اسم المدير والتوقيع مطلوبان'; end if;
  if exists (
    select 1 from public.form_manager_signatures s
    where s.active and s.pin_hash = extensions.crypt(trim(p_pin), s.pin_hash) and s.manager_name <> trim(p_manager_name)
  ) then
    raise exception 'هذا الرقم السري مستخدم لمدير آخر، اختر رقمًا مختلفًا';
  end if;

  update public.form_manager_signatures
     set active = false, updated_at = now()
   where active and manager_name = trim(p_manager_name) and coalesce(school, '') = coalesce(trim(p_school), '');

  insert into public.form_manager_signatures (manager_name, school, pin_hash, signature)
  values (trim(p_manager_name), nullif(trim(p_school), ''), extensions.crypt(trim(p_pin), extensions.gen_salt('bf')), p_signature)
  returning id into v_id;
  return v_id;
end;
$$;

-- الصلاحيات: الواجهة تستدعي دوال البوابة فقط؛ الإضافة والدالة الداخلية لمالك القاعدة
revoke all on function public.form_portal_admin_of(text), public.form_portal_add_admin(text, text),
  public.form_portal_login(text), public.form_portal_check(text), public.form_portal_logout(text),
  public.form_portal_change_pin(text, text, text), public.form_portal_set_signature(text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.form_portal_login(text), public.form_portal_check(text), public.form_portal_logout(text),
  public.form_portal_change_pin(text, text, text), public.form_portal_set_signature(text, text, text, text, text)
  to anon, authenticated;

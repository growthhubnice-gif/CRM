create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  email text unique not null,
  role text default 'employee',
  department text,
  phone text,
  status text default 'active',
  created_at timestamptz default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  company text,
  position text,
  status text default 'lead',
  notes text,
  assigned_to uuid references employees(id),
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references contacts(id) on delete cascade,
  employee_id uuid references employees(id),
  title text not null,
  meeting_date timestamptz not null,
  meeting_type text,
  status text default 'scheduled',
  notes text,
  created_at timestamptz default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  login_time timestamptz,
  logout_time timestamptz,
  total_minutes int,
  attendance_date date default ((now() at time zone 'Asia/Kolkata'))::date,
  created_at timestamptz default now()
);

alter table employees enable row level security;
alter table contacts enable row level security;
alter table meetings enable row level security;
alter table attendance enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $function$
  select exists (
    select 1
    from public.employees
    where user_id = auth.uid()
      and role in ('admin', 'manager')
  );
$function$;

create or replace function public.set_attendance_minutes()
returns trigger
language plpgsql
set search_path = public
as $function$
begin
  if new.logout_time is not null and new.login_time is not null then
    new.total_minutes := floor(extract(epoch from (new.logout_time - new.login_time)) / 60);
  else
    new.total_minutes := null;
  end if;
  return new;
end;
$function$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.employees (user_id, name, email, role, status)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'employee',
    'active'
  )
  on conflict (email) do update
    set user_id = excluded.user_id
  where public.employees.user_id is distinct from excluded.user_id;

  return new;
end;
$function$;

drop trigger if exists trg_attendance_minutes on public.attendance;
create trigger trg_attendance_minutes
before insert or update of login_time, logout_time on public.attendance
for each row
execute function public.set_attendance_minutes();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

drop policy if exists "Authenticated users can read employees" on public.employees;
drop policy if exists "Users can read own employee profile or admins can read all employees" on public.employees;
create policy "Users can read own employee profile or admins can read all employees"
on public.employees for select
to authenticated
using (auth.uid() = user_id or is_admin());

drop policy if exists "Admins can manage employees" on public.employees;
create policy "Admins can manage employees"
on public.employees for all
to authenticated
using (is_admin())
with check (is_admin());

drop policy if exists "Authenticated users can manage contacts" on public.contacts;
drop policy if exists "Admins can manage contacts" on public.contacts;
create policy "Admins can manage contacts"
on public.contacts for all
to authenticated
using (is_admin())
with check (is_admin());

drop policy if exists "Authenticated users can manage meetings" on public.meetings;
drop policy if exists "Admins can manage meetings" on public.meetings;
create policy "Admins can manage meetings"
on public.meetings for all
to authenticated
using (is_admin())
with check (is_admin());

drop policy if exists "Users can manage own attendance" on public.attendance;
create policy "Users can manage own attendance"
on public.attendance for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Admins can read all attendance" on public.attendance;
create policy "Admins can read all attendance"
on public.attendance for select
to authenticated
using (is_admin());

create index if not exists idx_employees_user on public.employees (user_id);
create index if not exists idx_contacts_assigned_to on public.contacts (assigned_to);
create index if not exists idx_contacts_created_by on public.contacts (created_by);
create index if not exists idx_meetings_contact on public.meetings (contact_id);
create index if not exists idx_meetings_employee on public.meetings (employee_id);
create index if not exists idx_meetings_date on public.meetings (meeting_date);
create index if not exists idx_attendance_employee on public.attendance (employee_id);
create index if not exists idx_attendance_date on public.attendance (attendance_date);
create index if not exists idx_attendance_user_date on public.attendance (user_id, attendance_date);
create unique index if not exists one_open_attendance_per_user_day
on public.attendance (user_id, attendance_date)
where logout_time is null;

create or replace view public.attendance_daily_summary
with (security_invoker = true) as
select
  a.user_id,
  a.employee_id,
  e.name as employee_name,
  e.email as employee_email,
  a.attendance_date,
  min(a.login_time) as first_login,
  max(a.logout_time) as last_logout,
  sum(a.total_minutes) as total_minutes,
  count(*) as sessions
from public.attendance a
left join public.employees e on e.id = a.employee_id
group by a.user_id, a.employee_id, e.name, e.email, a.attendance_date;

-- NYC Kenshinkai schema
create extension if not exists "uuid-ossp";

-- ===== ENUMS =====
create type user_role as enum ('member', 'admin');
create type practice_type as enum ('kids', 'adults', 'special');
create type practice_status as enum ('scheduled', 'cancelled', 'completed');
create type recurrence_type as enum ('none', 'weekly');
create type notification_channel as enum ('email', 'sms');
create type notification_event as enum ('created', 'cancelled', 'updated', 'reminder_24h');

-- ===== USERS (profile, extends auth.users) =====
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  role user_role not null default 'member',
  is_active boolean not null default true,
  notify_email boolean not null default true,
  notify_sms boolean not null default true,
  created_at timestamptz not null default now()
);

-- ===== LOCATIONS =====
create table public.locations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

-- ===== SENSEIS =====
create table public.senseis (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  rank text,
  notes text,
  created_at timestamptz not null default now()
);

-- ===== PRACTICES =====
create table public.practices (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  type practice_type not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  location_id uuid references public.locations(id) on delete set null,
  capacity int,
  description text,
  status practice_status not null default 'scheduled',
  recurrence recurrence_type not null default 'none',
  recurrence_parent_id uuid references public.practices(id) on delete cascade,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index practices_start_time_idx on public.practices(start_time);
create index practices_recurrence_parent_idx on public.practices(recurrence_parent_id);

-- ===== PRACTICE <-> SENSEIS (join) =====
create table public.practice_senseis (
  practice_id uuid not null references public.practices(id) on delete cascade,
  sensei_id uuid not null references public.senseis(id) on delete cascade,
  primary key (practice_id, sensei_id)
);

-- ===== ATTENDANCE =====
create table public.attendance (
  id uuid primary key default uuid_generate_v4(),
  practice_id uuid not null references public.practices(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  confirmed_at timestamptz not null default now(),
  unique (practice_id, user_id)
);

-- ===== NOTIFICATIONS (record/log) =====
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  practice_id uuid references public.practices(id) on delete cascade,
  channel notification_channel not null,
  event notification_event not null,
  subject text,
  body text,
  status text not null default 'sent',
  sent_at timestamptz not null default now()
);

-- ===== updated_at trigger =====
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger practices_set_updated_at
before update on public.practices
for each row execute function public.set_updated_at();

-- ===== auto-create profile row on signup =====
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ===== helper: is_admin =====
create or replace function public.is_admin(uid uuid)
returns boolean as $$
  select exists (
    select 1 from public.users where id = uid and role = 'admin' and is_active = true
  );
$$ language sql security definer stable set search_path = public;

-- ===== RLS =====
alter table public.users enable row level security;
alter table public.locations enable row level security;
alter table public.senseis enable row level security;
alter table public.practices enable row level security;
alter table public.practice_senseis enable row level security;
alter table public.attendance enable row level security;
alter table public.notifications enable row level security;

-- USERS
create policy "users_select_own_or_admin" on public.users
  for select using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "users_update_own" on public.users
  for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.users where id = auth.uid()));

create policy "users_admin_update_all" on public.users
  for update using (public.is_admin(auth.uid()));

create policy "users_admin_delete" on public.users
  for delete using (public.is_admin(auth.uid()));

-- LOCATIONS (readable by any authenticated member, writable by admin)
create policy "locations_select_authenticated" on public.locations
  for select using (auth.role() = 'authenticated');

create policy "locations_admin_write" on public.locations
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- SENSEIS
create policy "senseis_select_authenticated" on public.senseis
  for select using (auth.role() = 'authenticated');

create policy "senseis_admin_write" on public.senseis
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- PRACTICES (public read so guests can view schedule; admin write)
create policy "practices_select_public" on public.practices
  for select using (true);

create policy "practices_admin_write" on public.practices
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- PRACTICE_SENSEIS
create policy "practice_senseis_select_public" on public.practice_senseis
  for select using (true);

create policy "practice_senseis_admin_write" on public.practice_senseis
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- ATTENDANCE
create policy "attendance_select_authenticated" on public.attendance
  for select using (auth.role() = 'authenticated');

create policy "attendance_insert_own" on public.attendance
  for insert with check (auth.uid() = user_id);

create policy "attendance_delete_own_or_admin" on public.attendance
  for delete using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- NOTIFICATIONS
create policy "notifications_select_own_or_admin" on public.notifications
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "notifications_admin_insert" on public.notifications
  for insert with check (public.is_admin(auth.uid()) or auth.role() = 'service_role');

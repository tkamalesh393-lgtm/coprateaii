-- ============================================================================
-- Corporate AI Submissions Portal — Supabase schema
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- ============================================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ---------- Enums ----------
do $$ begin
  create type user_role as enum ('applicant', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type grant_status as enum
    ('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Needs Revision');
exception when duplicate_object then null; end $$;

-- ---------- Profiles (1:1 with auth.users) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  role user_role not null default 'applicant',
  organization text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Everyone signed in can see basic profile info (needed to show applicant/reviewer names)
create policy "profiles are readable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- ---------- Helper: is the current user an admin? ----------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------- Auto-create a profile row whenever a new auth user signs up ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role, organization)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'applicant'),
    new.raw_user_meta_data->>'organization'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Grants ----------
create table if not exists public.grants (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  applicant_name text not null,
  organization text not null,
  title text not null default '',
  category text not null default '',
  budget numeric not null default 0,
  timeline integer not null default 12,
  abstract text not null default '',
  detailed_pitch text not null default '',
  key_deliverables text[] not null default '{}',
  status grant_status not null default 'Draft',
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.grants enable row level security;

create policy "applicants can view their own grants"
  on public.grants for select
  to authenticated
  using (applicant_id = auth.uid() or public.is_admin());

create policy "applicants can insert their own grants"
  on public.grants for insert
  to authenticated
  with check (applicant_id = auth.uid());

create policy "applicants can update their own draft/revision grants"
  on public.grants for update
  to authenticated
  using (applicant_id = auth.uid() or public.is_admin())
  with check (applicant_id = auth.uid() or public.is_admin());

-- ---------- Review logs (audit trail of status changes) ----------
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  grant_id uuid not null references public.grants (id) on delete cascade,
  status_from grant_status not null,
  status_to grant_status not null,
  author_name text not null,
  author_email text not null,
  comment text not null default '',
  "timestamp" timestamptz not null default now()
);

alter table public.review_logs enable row level security;

create policy "review logs are readable by the grant owner or admins"
  on public.review_logs for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.grants g
      where g.id = review_logs.grant_id and g.applicant_id = auth.uid()
    )
  );

create policy "review logs can be inserted by the grant owner or admins"
  on public.review_logs for insert
  to authenticated
  with check (
    public.is_admin()
    or exists (
      select 1 from public.grants g
      where g.id = review_logs.grant_id and g.applicant_id = auth.uid()
    )
  );

-- ---------- Indexes ----------
create index if not exists idx_grants_applicant on public.grants (applicant_id);
create index if not exists idx_review_logs_grant on public.review_logs (grant_id);

-- ---------- Realtime (optional but nice: live status updates) ----------
alter publication supabase_realtime add table public.grants;
alter publication supabase_realtime add table public.review_logs;

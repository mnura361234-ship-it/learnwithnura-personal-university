-- LWN-PU initial production schema
-- Apply through Supabase SQL Editor or Supabase migrations.
-- Security model: authenticated owner sees only their own personal records.
-- Content is readable to authenticated users; content editing is restricted to service/admin workflows.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Founder',
  role text not null default 'founder' check (role in ('founder')),
  timezone text not null default 'Africa/Lagos',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_domains (
  id text primary key,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  level text not null default 'foundation',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.path_domains (
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  domain_id text not null references public.learning_domains(id) on delete restrict,
  sort_order integer not null default 0,
  primary key (path_id, domain_id)
);

create table if not exists public.lessons (
  id text primary key,
  domain_id text not null references public.learning_domains(id) on delete restrict,
  title text not null,
  objective text not null,
  difficulty text not null default 'beginner',
  estimated_minutes integer not null default 20 check (estimated_minutes between 1 and 600),
  prerequisite_ids text[] not null default '{}',
  content jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_diagnostics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','submitted','reviewed')),
  answers jsonb not null default '{}'::jsonb,
  score numeric(5,2),
  domain_results jsonb not null default '{}'::jsonb,
  recommended_path_id uuid references public.learning_paths(id) on delete set null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  started_at timestamptz,
  completed_at timestamptz,
  last_position jsonb not null default '{}'::jsonb,
  unique (user_id, lesson_id)
);

create table if not exists public.practice_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text references public.lessons(id) on delete set null,
  prompt text not null,
  response text not null,
  self_reflection text not null default '',
  review_status text not null default 'submitted' check (review_status in ('submitted','reviewed','needs_revision')),
  feedback text not null default '',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_key text not null,
  answers jsonb not null default '{}'::jsonb,
  score numeric(5,2),
  max_score numeric(5,2),
  passed boolean,
  feedback jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create table if not exists public.competency_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  domain_id text not null references public.learning_domains(id) on delete restrict,
  competency_key text not null,
  level smallint not null default 0 check (level between 0 and 5),
  evidence_summary text not null default '',
  evidence_refs jsonb not null default '[]'::jsonb,
  last_demonstrated_at timestamptz,
  next_review_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, competency_key)
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  domain_id text references public.learning_domains(id) on delete set null,
  lesson_id text references public.lessons(id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  minutes integer check (minutes is null or minutes between 1 and 1440),
  session_note text not null default ''
);

create table if not exists public.review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_type text not null check (source_type in ('lesson','assessment','practice','competency')),
  source_id text not null,
  due_at timestamptz not null,
  interval_days integer not null default 1 check (interval_days > 0),
  ease_factor numeric(4,2) not null default 2.50,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'planned' check (status in ('planned','active','paused','completed','archived')),
  milestones jsonb not null default '[]'::jsonb,
  artefacts jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  tags text[] not null default '{}',
  lesson_id text references public.lessons(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reflection_date date not null default current_date,
  wins text not null default '',
  challenges text not null default '',
  next_actions text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_diagnostics_user_date on public.user_diagnostics(user_id, started_at desc);
create index if not exists idx_progress_user_status on public.lesson_progress(user_id, status);
create index if not exists idx_practice_user_date on public.practice_submissions(user_id, submitted_at desc);
create index if not exists idx_assessments_user_date on public.assessment_attempts(user_id, submitted_at desc);
create index if not exists idx_competency_user_domain on public.competency_records(user_id, domain_id);
create index if not exists idx_sessions_user_date on public.study_sessions(user_id, started_at desc);
create index if not exists idx_reviews_user_due on public.review_items(user_id, due_at) where completed_at is null;
create index if not exists idx_projects_user_updated on public.projects(user_id, updated_at desc);
create index if not exists idx_notes_user_updated on public.study_notes(user_id, updated_at desc);

-- Profile creation is tied to the authenticated account; role is fixed to founder.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'Founder'), 'founder')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Enable RLS on every table.
alter table public.profiles enable row level security;
alter table public.learning_domains enable row level security;
alter table public.learning_paths enable row level security;
alter table public.path_domains enable row level security;
alter table public.lessons enable row level security;
alter table public.user_diagnostics enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.practice_submissions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.competency_records enable row level security;
alter table public.study_sessions enable row level security;
alter table public.review_items enable row level security;
alter table public.projects enable row level security;
alter table public.study_notes enable row level security;
alter table public.reflections enable row level security;
alter table public.audit_events enable row level security;

-- Owner can access only their profile.
drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()) and role = 'founder');

-- Published curriculum is readable only after authentication.
drop policy if exists "domains_read_authenticated" on public.learning_domains;
create policy "domains_read_authenticated" on public.learning_domains for select to authenticated using (is_active = true);
drop policy if exists "paths_read_authenticated" on public.learning_paths;
create policy "paths_read_authenticated" on public.learning_paths for select to authenticated using (is_published = true);
drop policy if exists "path_domains_read_authenticated" on public.path_domains;
create policy "path_domains_read_authenticated" on public.path_domains for select to authenticated using (exists (select 1 from public.learning_paths p where p.id = path_id and p.is_published = true));
drop policy if exists "lessons_read_authenticated" on public.lessons;
create policy "lessons_read_authenticated" on public.lessons for select to authenticated using (is_published = true);

-- Personal data policies: each authenticated user can access only rows they own.
do $$
declare t text;
begin
  foreach t in array array['user_diagnostics','lesson_progress','practice_submissions','assessment_attempts','competency_records','study_sessions','review_items','projects','study_notes','reflections'] loop
    execute format('drop policy if exists %I on public.%I', t || '_own_all', t);
    execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || '_own_all', t);
  end loop;
end $$;

-- Audit events are owner-readable; inserts are expected from trusted server-side functions.
drop policy if exists "audit_read_own" on public.audit_events;
create policy "audit_read_own" on public.audit_events for select to authenticated using (user_id = (select auth.uid()));

-- No authenticated direct writes to curriculum or audit_events.
revoke insert, update, delete on public.learning_domains, public.learning_paths, public.path_domains, public.lessons from anon, authenticated;
revoke insert, update, delete on public.audit_events from anon, authenticated;

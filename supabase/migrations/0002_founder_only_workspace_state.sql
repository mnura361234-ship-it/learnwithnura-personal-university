-- Restrict LWN-PU personal data to the founder identity and add cloud workspace state.
create or replace function public.is_lwn_founder()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'mnura361234@gmail.com';
$$;
revoke all on function public.is_lwn_founder() from public, anon;
grant execute on function public.is_lwn_founder() to authenticated;

create table if not exists public.user_workspace_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_workspace_state enable row level security;
drop policy if exists workspace_state_founder_only on public.user_workspace_state;
create policy workspace_state_founder_only on public.user_workspace_state
  for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_lwn_founder()))
  with check (user_id = (select auth.uid()) and (select public.is_lwn_founder()));

do $$
declare t text;
begin
  foreach t in array array['user_diagnostics','lesson_progress','practice_submissions','assessment_attempts','competency_records','study_sessions','review_items','projects','study_notes','reflections'] loop
    execute format('drop policy if exists %I on public.%I', t || '_own_all', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid()) and (select public.is_lwn_founder())) with check (user_id = (select auth.uid()) and (select public.is_lwn_founder()))',
      t || '_founder_only', t
    );
  end loop;
end $$;

drop policy if exists profile_select_own on public.profiles;
create policy profile_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()) and (select public.is_lwn_founder()));
drop policy if exists profile_update_own on public.profiles;
create policy profile_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select public.is_lwn_founder()))
  with check (id = (select auth.uid()) and role = 'founder' and (select public.is_lwn_founder()));

drop policy if exists audit_read_own on public.audit_events;
create policy audit_read_own on public.audit_events for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_lwn_founder()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if lower(coalesce(new.email, '')) = 'mnura361234@gmail.com' then
    insert into public.profiles (id, display_name, role)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'Nura Abdulkareem Muhammad'), 'founder')
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

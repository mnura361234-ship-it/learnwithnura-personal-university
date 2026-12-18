-- Curriculum visibility is restricted to the founder account.
drop policy if exists domains_read_authenticated on public.learning_domains;
create policy domains_read_authenticated on public.learning_domains for select to authenticated
  using (is_active = true and (select public.is_lwn_founder()));
drop policy if exists paths_read_authenticated on public.learning_paths;
create policy paths_read_authenticated on public.learning_paths for select to authenticated
  using (is_published = true and (select public.is_lwn_founder()));
drop policy if exists path_domains_read_authenticated on public.path_domains;
create policy path_domains_read_authenticated on public.path_domains for select to authenticated
  using ((select public.is_lwn_founder()) and exists (select 1 from public.learning_paths p where p.id = path_id and p.is_published = true));
drop policy if exists lessons_read_authenticated on public.lessons;
create policy lessons_read_authenticated on public.lessons for select to authenticated
  using (is_published = true and (select public.is_lwn_founder()));

-- JWT claims are read-only; SECURITY INVOKER avoids exposing a privileged RPC.
alter function public.is_lwn_founder() security invoker;

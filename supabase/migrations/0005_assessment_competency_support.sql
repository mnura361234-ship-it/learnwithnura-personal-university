-- Assessment attempt identity and competency review scheduling.
-- Applied to the LearnWithNura Personal University Supabase project.

alter table public.assessment_attempts
  add constraint assessment_attempts_user_assessment_key_key
  unique (user_id, assessment_key);

create index if not exists idx_competency_user_review
  on public.competency_records (user_id, next_review_at);

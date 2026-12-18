create unique index if not exists review_items_user_source_unique
  on public.review_items (user_id, source_type, source_id);
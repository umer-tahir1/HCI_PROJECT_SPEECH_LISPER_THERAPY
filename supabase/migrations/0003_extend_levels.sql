alter table public.level_progress
  drop constraint level_progress_level_check,
  add constraint level_progress_level_check check (level between 1 and 12);

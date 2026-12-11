-- SoundSprout: table privileges for signed-in parents.
--
-- Row level security (0001) decides WHICH rows a parent may touch, but Postgres also needs a
-- table privilege before RLS is even checked. Newer Supabase projects no longer grant these to
-- `authenticated` automatically, so without this file every app request fails with
-- "permission denied for table ...". `anon` (signed out) still gets nothing.

-- profiles: read your own row (RLS). Insert only id and name, never `plan` (SaaS hook).
-- Updating `full_name` only is already granted in 0001.
grant select on public.profiles to authenticated;
grant insert (id, full_name) on public.profiles to authenticated;

-- Everything else is limited by RLS to the parent's own children.
grant select, insert, update, delete on public.children       to authenticated;
grant select, insert, update, delete on public.child_settings to authenticated;
grant select, insert, update, delete on public.sessions       to authenticated;
grant select, insert, update, delete on public.attempts       to authenticated;
grant select, insert, update, delete on public.word_progress  to authenticated;
grant select, insert, update, delete on public.level_progress to authenticated;

-- RLS helper used by the policies above.
grant execute on function public.is_my_child(uuid) to authenticated;

-- SoundSprout: initial schema.
-- PRIVACY: there is deliberately NO column for audio or speech transcripts anywhere.
-- Only scores and which words were practised are stored.

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  plan        text not null default 'free' check (plan in ('free', 'pro')), -- SaaS hook
  created_at  timestamptz not null default now()
);

create table public.children (
  id          uuid primary key,
  parent_id   uuid not null references public.profiles (id) on delete cascade,
  name        text not null,
  avatar      text not null,
  age_band    text not null check (age_band in ('1-5', '6-10')),
  track       text not null check (track in ('lisp', 'autism', 'both', 'general')),
  interests   text[] not null default '{}',
  created_at  timestamptz not null default now()
);
create index children_parent_idx on public.children (parent_id);

create table public.child_settings (
  child_id             uuid primary key references public.children (id) on delete cascade,
  sound_on             boolean not null default true,
  music_on             boolean not null default true,
  animation_level      text not null default 'full' check (animation_level in ('full', 'reduced', 'none')),
  visual_intensity     text not null default 'bright' check (visual_intensity in ('bright', 'soft')),
  tts_rate             real not null default 0.85 check (tts_rate between 0.5 and 1.0),
  voice                text not null default 'female' check (voice in ('female', 'male')),
  adaptive_enabled     boolean not null default true,
  calm_mode_enabled    boolean not null default true,
  parent_assist_mode   boolean not null default false,
  allow_online_speech  boolean not null default false,
  baseline_volume      real not null default 0
);

create table public.sessions (
  id               uuid primary key,
  child_id         uuid not null references public.children (id) on delete cascade,
  started_at       timestamptz not null default now(),
  ended_at         timestamptz,
  words_practiced  integer not null default 0,
  correct          integer not null default 0,
  close            integer not null default 0,
  stars_earned     integer not null default 0 check (stars_earned between 0 and 3),
  calm_triggers    integer not null default 0,
  duration_sec     integer not null default 0
);
create index sessions_child_idx on public.sessions (child_id, started_at desc);

create table public.attempts (
  id              uuid primary key,
  session_id      uuid not null references public.sessions (id) on delete cascade,
  child_id        uuid not null references public.children (id) on delete cascade,
  word_id         text not null,
  result          text not null check (result in ('correct', 'close', 'try_again', 'no_speech')),
  similarity      real not null,
  detected_issue  text check (detected_issue in
                    ('s_as_th', 'z_as_th', 's_as_sh', 'th_as_f', 'th_as_s', 'missing_syllable', 'unclear')),
  response_ms     integer not null,
  attempt_no      integer not null,
  created_at      timestamptz not null default now()
);
create index attempts_child_idx on public.attempts (child_id, created_at desc);
create index attempts_session_idx on public.attempts (session_id);

create table public.word_progress (
  child_id          uuid not null references public.children (id) on delete cascade,
  word_id           text not null,
  attempts          integer not null default 0,
  successes         integer not null default 0,
  streak            integer not null default 0,
  correct_sessions  integer not null default 0,
  mastered          boolean not null default false,
  last_seen         timestamptz not null default now(),
  primary key (child_id, word_id)
);

create table public.level_progress (
  child_id   uuid not null references public.children (id) on delete cascade,
  level      integer not null check (level between 1 and 10),
  stars      integer not null default 0 check (stars between 0 and 3),
  unlocked   boolean not null default false,
  completed  boolean not null default false,
  primary key (child_id, level)
);

-- ---------------------------------------------------------------- new user -> profile

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- row level security

-- True when the child belongs to the signed-in parent.
create or replace function public.is_my_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.children c
    where c.id = cid and c.parent_id = (select auth.uid())
  );
$$;

alter table public.profiles       enable row level security;
alter table public.children       enable row level security;
alter table public.child_settings enable row level security;
alter table public.sessions       enable row level security;
alter table public.attempts       enable row level security;
alter table public.word_progress  enable row level security;
alter table public.level_progress enable row level security;

-- profiles: you can read and edit only your own row.
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- A parent must not be able to upgrade their own plan from the app.
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

-- children: only the parent.
create policy children_all on public.children for all to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));

-- everything else: only through a child you own.
create policy child_settings_all on public.child_settings for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy sessions_all on public.sessions for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy attempts_all on public.attempts for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy word_progress_all on public.word_progress for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy level_progress_all on public.level_progress for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));

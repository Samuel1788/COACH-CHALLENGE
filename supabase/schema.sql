-- =====================================================================
--  COACH CHALLENGE – database schema (Supabase / Postgres)
--
--  How to run: Supabase Dashboard -> SQL Editor -> New query ->
--  paste this whole file -> Run.
--
--  The script is idempotent: running it again is safe (it uses
--  IF NOT EXISTS / CREATE OR REPLACE / DROP ... IF EXISTS).
--
--  Security model
--  * Everything lives in the "public" schema with Row Level Security ON.
--  * The project was created WITHOUT automatic API grants, so every
--    table and function below gets explicit GRANTs.
--  * There is NO "correct answer": every video is an open poll.
--    After voting, users see how everybody voted (overall, fans vs.
--    referees). Before voting they see nothing, so the numbers cannot
--    influence their decision.
--  * Individual votes of other users are never readable; only
--    aggregated counts are returned by functions (cast_vote /
--    get_vote_result), and only to users who already voted.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Viewer types (extensible list: Hockey Fan, Pro Referee, ...)
-- ---------------------------------------------------------------------
create table if not exists public.viewer_types (
  code         text primary key,              -- stored in profiles / votes
  label        text not null,                 -- shown in the UI
  stats_group  text not null                  -- which bar in the stats
               check (stats_group in ('fans', 'referees')),
  selectable   boolean not null default true, -- can users pick it?
  sort_order   int not null default 0
);

insert into public.viewer_types (code, label, stats_group, selectable, sort_order) values
  ('fan',     'Hockey Fan',  'fans',     true, 1),
  ('referee', 'Pro Referee', 'referees', true, 2)
  -- Later, e.g.:
  -- ('amateur_referee', 'Amateur Referee', 'referees', true, 3),
  -- ('player_coach',    'Player / Coach',  'fans',     true, 4)
on conflict (code) do update set label = excluded.label;


-- ---------------------------------------------------------------------
-- 2. Profiles (one row per auth user, created by a trigger)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  viewer_type  text not null default 'fan' references public.viewer_types (code),
  is_admin     boolean not null default false,  -- set manually in the dashboard
  created_at   timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 3. Videos
-- ---------------------------------------------------------------------
create table if not exists public.videos (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,                    -- for the admin list
  source         text not null default 'youtube'
                 check (source in ('youtube', 'upload')),
  youtube_id     text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  storage_path   text,                             -- future: own uploads
  start_seconds  numeric(8, 2) not null default 0 check (start_seconds >= 0),
  end_seconds    numeric(8, 2) not null,
  status         text not null default 'draft'
                 check (status in ('draft', 'published')),
  created_by     uuid references auth.users (id) on delete set null default auth.uid(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint videos_clip_range check (end_seconds > start_seconds),
  constraint videos_source_ok check (
    (source = 'youtube' and youtube_id is not null) or
    (source = 'upload'  and storage_path is not null)
  )
);

create index if not exists videos_status_created_idx
  on public.videos (status, created_at desc);

-- Portrait frame (optional, chosen by the admin per video):
--   null      = show the whole video (fits the width)
--   0 .. 1    = fill the phone screen height, horizontal position of the
--               frame: 0 = left edge, 0.5 = centre, 1 = right edge
-- Added in step 7; "add column if not exists" keeps the script re-runnable.
alter table public.videos add column if not exists crop_x numeric(4, 3);
alter table public.videos drop constraint if exists videos_crop_x_range;
alter table public.videos add constraint videos_crop_x_range
  check (crop_x is null or (crop_x >= 0 and crop_x <= 1));


-- ---------------------------------------------------------------------
-- 4. (removed) video_answers – the app has no "correct answer".
--    Dropped in case an older version of this script created it.
-- ---------------------------------------------------------------------
drop table if exists public.video_answers cascade;


-- ---------------------------------------------------------------------
-- 5. Votes (one per user per video, cannot be changed)
-- ---------------------------------------------------------------------
create table if not exists public.votes (
  id                   uuid primary key default gen_random_uuid(),
  video_id             uuid not null references public.videos (id) on delete cascade,
  user_id              uuid not null references auth.users (id) on delete cascade,
  decision             text not null check (decision in ('foul', 'no_foul')),
  viewer_type_at_vote  text not null references public.viewer_types (code),
  created_at           timestamptz not null default now(),
  constraint votes_one_per_user unique (video_id, user_id)
);

create index if not exists votes_video_idx on public.votes (video_id);


-- =====================================================================
--  Helper functions + triggers
-- =====================================================================

-- Is the current user an admin? Used inside RLS policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Keep videos.updated_at current.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists videos_touch_updated_at on public.videos;
create trigger videos_touch_updated_at
  before update on public.videos
  for each row execute function public.touch_updated_at();

-- Create a profile automatically after sign-up.
-- The app sends display_name and viewer_type in the sign-up metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_type text := new.raw_user_meta_data ->> 'viewer_type';
begin
  -- Only allow selectable types; anything else becomes 'fan'.
  if v_type is null or not exists (
    select 1 from public.viewer_types t where t.code = v_type and t.selectable
  ) then
    v_type := 'fan';
  end if;

  insert into public.profiles (id, display_name, viewer_type)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
             split_part(new.email, '@', 1)),
    v_type
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- =====================================================================
--  Voting + statistics (the only way users can see stats)
-- =====================================================================

-- Stats of one video for the current user, or NULL if they have not voted.
create or replace function public.get_vote_result(p_video_id uuid)
returns jsonb
language plpgsql
volatile  -- must see a vote inserted by cast_vote() a moment earlier
security definer
set search_path = ''
as $$
declare
  v_my       text;
  v_my_type  text;
begin
  select v.decision, v.viewer_type_at_vote
    into v_my, v_my_type
    from public.votes v
   where v.video_id = p_video_id and v.user_id = auth.uid();

  -- Not voted yet -> reveal nothing.
  if v_my is null then
    return null;
  end if;

  return jsonb_build_object(
    'video_id',    p_video_id,
    'my_decision', v_my,
    'my_group',    (select t.stats_group from public.viewer_types t where t.code = v_my_type),
    'overall', (
      select jsonb_build_object(
        'total',   count(*),
        'foul',    count(*) filter (where v.decision = 'foul'),
        'no_foul', count(*) filter (where v.decision = 'no_foul')
      )
      from public.votes v
      where v.video_id = p_video_id
    ),
    -- One entry per stats group (fans, referees), also when it has 0 votes.
    'groups', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'group',   s.grp,
               'total',   s.total,
               'foul',    s.foul,
               'no_foul', s.no_foul
             ) order by s.grp_order), '[]'::jsonb)
      from (
        select t.stats_group                                     as grp,
               min(t.sort_order)                                 as grp_order,
               count(v.id)                                       as total,
               count(v.id) filter (where v.decision = 'foul')    as foul,
               count(v.id) filter (where v.decision = 'no_foul') as no_foul
          from public.viewer_types t
          left join public.votes v
                 on v.viewer_type_at_vote = t.code
                and v.video_id = p_video_id
         group by t.stats_group
      ) s
    )
  );
end;
$$;

-- Cast a vote and get the result back in one call.
-- Voting twice does not change the first vote; it just returns the result.
create or replace function public.cast_vote(p_video_id uuid, p_decision text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_type text;
begin
  if v_uid is null then
    raise exception 'You must be signed in to vote.' using errcode = '28000';
  end if;

  if p_decision not in ('foul', 'no_foul') then
    raise exception 'Invalid decision: %', p_decision using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.videos where id = p_video_id and status = 'published'
  ) then
    raise exception 'Video not found.' using errcode = 'P0002';
  end if;

  select p.viewer_type into v_type from public.profiles p where p.id = v_uid;
  if v_type is null then
    raise exception 'Profile not found.' using errcode = 'P0002';
  end if;

  insert into public.votes (video_id, user_id, decision, viewer_type_at_vote)
  values (p_video_id, v_uid, p_decision, v_type)
  on conflict (video_id, user_id) do nothing;

  return public.get_vote_result(p_video_id);
end;
$$;

-- Profile stats: how many videos I voted on.
create or replace function public.my_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('voted', count(*))
    from public.votes v
   where v.user_id = auth.uid();
$$;

-- Admin list: number of votes per video.
create or replace function public.admin_video_stats()
returns table (video_id uuid, total bigint, foul bigint, no_foul bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;

  return query
    select v.video_id,
           count(*),
           count(*) filter (where v.decision = 'foul'),
           count(*) filter (where v.decision = 'no_foul')
      from public.votes v
     group by v.video_id;
end;
$$;


-- =====================================================================
--  Row Level Security policies
-- =====================================================================

alter table public.viewer_types  enable row level security;
alter table public.profiles      enable row level security;
alter table public.videos        enable row level security;
alter table public.votes         enable row level security;

-- viewer_types: everyone can read the list (sign-up form).
drop policy if exists "viewer_types: read" on public.viewer_types;
create policy "viewer_types: read" on public.viewer_types
  for select to anon, authenticated
  using (true);

-- profiles: you see your own profile, admins see all.
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- profiles: you can edit your own profile, only with a selectable type.
-- (Which COLUMNS can be edited is limited by the GRANT below:
--  display_name and viewer_type only – never is_admin.)
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and exists (
      select 1 from public.viewer_types t
      where t.code = viewer_type and t.selectable
    )
  );

-- videos: everyone sees published videos, admins see everything.
drop policy if exists "videos: read published" on public.videos;
create policy "videos: read published" on public.videos
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "videos: admin insert" on public.videos;
create policy "videos: admin insert" on public.videos
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "videos: admin update" on public.videos;
create policy "videos: admin update" on public.videos
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "videos: admin delete" on public.videos;
create policy "videos: admin delete" on public.videos
  for delete to authenticated
  using (public.is_admin());

-- votes: you can read only your own votes (to know what you already voted).
-- Inserting goes only through cast_vote(); no update/delete = vote is final.
drop policy if exists "votes: read own" on public.votes;
create policy "votes: read own" on public.votes
  for select to authenticated
  using (user_id = auth.uid());


-- =====================================================================
--  Grants (the project does not grant API access automatically)
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Start clean, then grant exactly what is needed.
revoke all on public.viewer_types, public.profiles, public.videos,
              public.votes
  from anon, authenticated;

grant select on public.viewer_types to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, viewer_type) on public.profiles to authenticated;

grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;      -- RLS: admins only

grant select on public.votes to authenticated;

-- Functions: nobody by default, then only who needs them.
revoke all on function public.is_admin()                    from public, anon, authenticated;
revoke all on function public.get_vote_result(uuid)         from public, anon, authenticated;
revoke all on function public.cast_vote(uuid, text)         from public, anon, authenticated;
revoke all on function public.my_stats()                    from public, anon, authenticated;
revoke all on function public.admin_video_stats()           from public, anon, authenticated;

grant execute on function public.is_admin()                to anon, authenticated; -- used by RLS
grant execute on function public.get_vote_result(uuid)     to authenticated;
grant execute on function public.cast_vote(uuid, text)     to authenticated;
grant execute on function public.my_stats()                to authenticated;
grant execute on function public.admin_video_stats()       to authenticated;

-- Done. Next: make yourself admin (see README, "Nastavenie admina").

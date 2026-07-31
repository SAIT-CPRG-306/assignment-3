-- =============================================================================
-- 0003_save_movie_rpc.sql — atomic "save a movie and its cast" routine
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   Saving a film touches three tables, so doing it as three separate calls
--   from the web application risks leaving a movie behind with a half-written
--   cast if any one call fails. This migration moves the whole operation into a
--   single database function that either succeeds completely or changes
--   nothing. The inputs are an optional movie id (null means "create"), a
--   title, a release year and an ordered array of actor names; the processing
--   inserts or updates the movie row, finds-or-creates one `actors` row per
--   name, and rewrites `movie_actors` so the stored cast matches the array
--   exactly; the output is the movie's id. The function is SECURITY INVOKER, so
--   it runs with the caller's own permissions and every row level security
--   policy from 0002 still applies — a signed-in `user` calling this function
--   directly is refused just as surely as one poking at the tables.
-- =============================================================================

create or replace function public.save_movie(
  p_id           uuid,
  p_title        text,
  p_release_year integer,
  p_actors       text[]
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_movie_id uuid;
  v_actor_id uuid;
  v_name     text;
  v_order    integer := 0;
begin
  -- --- Step 1: create or update the movie row -------------------------------
  if p_id is null then
    insert into movies (title, release_year)
    values (trim(p_title), p_release_year)
    returning id into v_movie_id;
  else
    update movies
       set title        = trim(p_title),
           release_year = p_release_year,
           updated_at   = now()
     where id = p_id
    returning id into v_movie_id;

    -- Zero rows means either the movie is gone or row level security hid it
    -- from this caller. Both are a failure from the caller's point of view.
    if v_movie_id is null then
      raise exception 'Movie % was not found, or you do not have permission to change it', p_id
        using errcode = 'no_data_found';
    end if;
  end if;

  -- --- Step 2: clear the existing cast --------------------------------------
  -- The cast is replaced wholesale rather than diffed; it is a short list and
  -- this keeps the "what the admin typed is what gets stored" rule obvious.
  delete from movie_actors where movie_id = v_movie_id;

  -- --- Step 3: find-or-create each actor, then re-link them ------------------
  foreach v_name in array coalesce(p_actors, array[]::text[])
  loop
    v_name := trim(v_name);
    continue when v_name = '';

    -- `do nothing` rather than `do update` so this needs no UPDATE privilege
    -- on actors; the select below reads back the id either way.
    insert into actors (name)
    values (v_name)
    on conflict (lower(trim(name))) do nothing;

    select id into v_actor_id
      from actors
     where lower(trim(name)) = lower(v_name);

    insert into movie_actors (movie_id, actor_id, billing_order)
    values (v_movie_id, v_actor_id, v_order)
    on conflict (movie_id, actor_id) do nothing;

    v_order := v_order + 1;
  end loop;

  return v_movie_id;
end;
$$;

-- Signed-out visitors have no business calling this at all. Row level security
-- is still the real boundary; this simply fails them earlier and more clearly.
revoke execute on function public.save_movie(uuid, text, integer, text[]) from public, anon;
grant  execute on function public.save_movie(uuid, text, integer, text[]) to authenticated;

comment on function public.save_movie(uuid, text, integer, text[]) is
  'Insert or update a movie and replace its cast in one transaction.';

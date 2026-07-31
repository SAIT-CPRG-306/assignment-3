-- =============================================================================
-- 0005_save_movie_optional_id.sql — make save_movie's id parameter optional
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   The routine added in 0003 took the movie id as its first parameter, which
--   forced every caller adding a brand new film to pass an explicit null to say
--   "there is no id yet". This migration re-orders the signature so the three
--   values a movie always has — title, release year and cast — come first and
--   the id comes last with a default of null. PostgreSQL requires parameters
--   with defaults to be declared after those without, which is why the whole
--   signature moves rather than just the default being bolted on. The body is
--   unchanged: a null id still means "insert", a supplied id still means
--   "update that row", and the function remains SECURITY INVOKER so row level
--   security continues to decide who is actually allowed to do either. The
--   practical benefit is that adding a movie now reads as save_movie(title,
--   year, cast) with no placeholder argument at the call site.
-- =============================================================================

-- The parameter list changes, so this is a drop-and-create rather than a
-- CREATE OR REPLACE (Postgres treats a re-ordered signature as a new function).
drop function if exists public.save_movie(uuid, text, integer, text[]);

create function public.save_movie(
  p_title        text,
  p_release_year integer,
  p_actors       text[],
  p_id           uuid default null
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
revoke execute on function public.save_movie(text, integer, text[], uuid) from public, anon;
grant  execute on function public.save_movie(text, integer, text[], uuid) to authenticated;

comment on function public.save_movie(text, integer, text[], uuid) is
  'Insert or update a movie and replace its cast in one transaction.';

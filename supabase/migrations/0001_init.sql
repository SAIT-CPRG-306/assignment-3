-- =============================================================================
-- 0001_init.sql — base schema for the IMR movie portal
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   Creates the four tables the Internet Movies Rental (IMR) portal is built
--   on. The input to this migration is an empty Supabase database; the output
--   is a normalised movie catalogue plus the profile table that carries each
--   account's permission level. `movies` holds one row per film (title and
--   release year), `actors` holds one row per distinct performer, and
--   `movie_actors` is the many-to-many join between them so that a single
--   actor can appear in any number of films without their name ever being
--   stored twice. `profiles` mirrors `auth.users` one-for-one and stores the
--   `user` / `admin` role that later migrations use to decide who may write.
--   Data integrity is enforced here rather than only in the application:
--   CHECK constraints bound the title length and release year, and
--   case-insensitive unique indexes stop duplicate films and duplicate actors.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- profiles — one row per authenticated account, created automatically by the
-- trigger added in 0002. `role` is the entire authorisation model.
-- -----------------------------------------------------------------------------
create table profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  role       text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

comment on table profiles is
  'Per-account profile. role drives every write policy in the database.';

-- -----------------------------------------------------------------------------
-- movies — the catalogue itself.
-- 1888 is the year of Roundhay Garden Scene, the earliest surviving film, and
-- is used as the lower bound everywhere (database, server action and browser
-- form) so all three layers agree on what a valid year is.
-- -----------------------------------------------------------------------------
create table movies (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(trim(title)) between 1 and 200),
  release_year integer not null check (release_year between 1888 and 2100),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Two films may share a title only if they were released in different years,
-- and the comparison ignores case and surrounding whitespace.
create unique index movies_title_year_key
  on movies (lower(trim(title)), release_year);

comment on table movies is 'One row per film in the IMR rental catalogue.';

-- -----------------------------------------------------------------------------
-- actors — one row per distinct performer, reused across every film.
-- -----------------------------------------------------------------------------
create table actors (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(trim(name)) between 1 and 120),
  created_at timestamptz not null default now()
);

-- "morgan freeman" and "Morgan Freeman" must resolve to the same actor row.
create unique index actors_name_key on actors (lower(trim(name)));

comment on table actors is 'Distinct performers, shared by any number of movies.';

-- -----------------------------------------------------------------------------
-- movie_actors — the many-to-many join. billing_order preserves the order the
-- admin typed the cast in, so the UI can render it back the same way.
-- Both foreign keys cascade: deleting a movie or an actor cleans up the join
-- rows automatically and never leaves orphans behind.
-- -----------------------------------------------------------------------------
create table movie_actors (
  movie_id      uuid not null references movies (id) on delete cascade,
  actor_id      uuid not null references actors (id) on delete cascade,
  billing_order integer not null default 0,
  primary key (movie_id, actor_id)
);

-- The primary key already indexes movie_id; this covers lookups the other way
-- ("which films is this actor in?").
create index movie_actors_actor_id_idx on movie_actors (actor_id);

comment on table movie_actors is
  'Join table linking movies to actors, ordered by billing_order.';

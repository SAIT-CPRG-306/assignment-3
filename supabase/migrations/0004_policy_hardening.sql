-- =============================================================================
-- 0004_policy_hardening.sql — act on the Supabase security linter findings
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   Running Supabase's security advisor after 0002 raised two legitimate
--   complaints, and this migration answers both. First, `handle_new_user()` is
--   a SECURITY DEFINER trigger function, but it was also reachable as a public
--   REST endpoint at /rest/v1/rpc/handle_new_user; its EXECUTE grant is revoked
--   here, which does not affect the trigger because PostgreSQL checks that
--   privilege when the trigger is created rather than each time it fires.
--   Second, the admin policies were written as FOR ALL, which meant `is_admin()`
--   was evaluated on every row of every public catalogue read even though the
--   answer could not change the outcome — the separate "anyone can read" policy
--   already allowed it. They are re-created here as explicit INSERT, UPDATE and
--   DELETE policies so reads never touch the function at all. Every remaining
--   call is wrapped as `(select is_admin())` so Postgres evaluates it once per
--   statement instead of once per row, which is the pattern Supabase recommends
--   for row level security at scale. The permission model itself is unchanged.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Stop exposing the signup trigger function over the REST API
-- -----------------------------------------------------------------------------
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Replace the FOR ALL admin policies with per-command policies
-- `using` decides which rows may be targeted, `with check` decides what a row
-- is allowed to look like afterwards. UPDATE needs both so an admin check
-- cannot be sidestepped by rewriting the row on the way through.
-- -----------------------------------------------------------------------------
drop policy "Admins can manage movies"        on movies;
drop policy "Admins can manage actors"        on actors;
drop policy "Admins can manage the cast list" on movie_actors;

create policy "Admins can add movies"
  on movies for insert with check ((select is_admin()));
create policy "Admins can edit movies"
  on movies for update using ((select is_admin())) with check ((select is_admin()));
create policy "Admins can delete movies"
  on movies for delete using ((select is_admin()));

create policy "Admins can add actors"
  on actors for insert with check ((select is_admin()));
create policy "Admins can edit actors"
  on actors for update using ((select is_admin())) with check ((select is_admin()));
create policy "Admins can delete actors"
  on actors for delete using ((select is_admin()));

create policy "Admins can add cast entries"
  on movie_actors for insert with check ((select is_admin()));
create policy "Admins can edit cast entries"
  on movie_actors for update using ((select is_admin())) with check ((select is_admin()));
create policy "Admins can delete cast entries"
  on movie_actors for delete using ((select is_admin()));

-- -----------------------------------------------------------------------------
-- 3. Same one-evaluation-per-statement treatment for the profile read policy
-- -----------------------------------------------------------------------------
drop policy "Users can read their own profile" on profiles;

create policy "Users can read their own profile"
  on profiles for select using (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Note on is_admin(): it stays SECURITY DEFINER and stays callable by signed-in
-- users. Both are deliberate. It must be SECURITY DEFINER or the "read your own
-- profile" policy above would hide the very row it needs to inspect, and the
-- row level security policies could not call it if the grant were revoked. It
-- leaks nothing: it reports only whether the caller themselves is an admin.
-- -----------------------------------------------------------------------------

-- =============================================================================
-- 0002_auth_and_rls.sql — accounts, roles and row level security
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   Implements the "different authentications for different users" half of the
--   assignment. The input is a signed-up Supabase account; the processing hangs
--   a trigger off `auth.users` so that every new account is automatically given
--   a `profiles` row with the least-privileged role, `user`; the output is a
--   database that answers every read and write request according to who is
--   asking. Row level security is switched on for all four tables so the rules
--   live in Postgres rather than in the browser, which means an attacker who
--   calls the REST API directly is refused exactly like the UI refuses them.
--   Anyone — even a signed-out visitor — may read the catalogue, but only an
--   account whose profile role is `admin` may insert, update or delete a movie,
--   an actor or a cast entry. The `is_admin()` helper is SECURITY DEFINER so
--   that checking the caller's role is not itself blocked by the policy on
--   `profiles`, which would otherwise recurse.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Automatic profile provisioning
-- Runs as the definer so it can write to `profiles` while RLS is active. Every
-- account created through supabase.auth.signUp() lands here and gets role
-- 'user'; promotion to 'admin' is a deliberate manual step.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data ->> 'full_name', 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Role helper
-- SECURITY DEFINER on purpose: the "users can read only their own profile"
-- policy below would otherwise make this function unable to see the row it
-- needs to check. search_path is pinned so the function cannot be tricked into
-- resolving `profiles` to an attacker-controlled schema.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- Enable row level security
-- Until a policy grants access, these tables now deny everything by default.
-- -----------------------------------------------------------------------------
alter table profiles     enable row level security;
alter table movies       enable row level security;
alter table actors       enable row level security;
alter table movie_actors enable row level security;

-- -----------------------------------------------------------------------------
-- Read policies — the catalogue is public, profiles are private
-- -----------------------------------------------------------------------------
create policy "Anyone can read movies"
  on movies for select using (true);

create policy "Anyone can read actors"
  on actors for select using (true);

create policy "Anyone can read the cast list"
  on movie_actors for select using (true);

create policy "Users can read their own profile"
  on profiles for select using (id = auth.uid());

-- -----------------------------------------------------------------------------
-- Write policies — administrators only
-- `using` governs which existing rows may be touched, `with check` governs what
-- the row is allowed to look like afterwards; both are required so an admin
-- check cannot be sidestepped by an UPDATE that rewrites the row.
-- -----------------------------------------------------------------------------
create policy "Admins can manage movies"
  on movies for all using (is_admin()) with check (is_admin());

create policy "Admins can manage actors"
  on actors for all using (is_admin()) with check (is_admin());

create policy "Admins can manage the cast list"
  on movie_actors for all using (is_admin()) with check (is_admin());

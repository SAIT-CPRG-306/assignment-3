# IMR Movie Portal

**CPRG-306 Web Development 2 — Assignment 3**
Eric Singer · SAIT · 2026-07-31

A full-stack catalogue portal for the **Internet Movies Rental Company (IMR)**, built with
Next.js 16 and Supabase. Every film lists its **title, cast and release year**, and
administrators can **add, edit and delete** films directly on the catalogue page.

**Live site:** <https://assignment-3-nu-pink.vercel.app>
**Repository:** <https://github.com/SAIT-CPRG-306/assignment-3>

---

## Two tiers of access

The assignment asks for "different authentications for different users", which this
implements as two roles:

| | Browse the catalogue | Add / edit / delete |
|---|---|---|
| **Signed out** | ✅ | ❌ |
| **`user`** (what every new signup gets) | ✅ | ❌ |
| **`admin`** | ✅ | ✅ |

The distinction is enforced in three independent places, so hiding a button is never what
keeps the data safe:

1. **The UI** does not render controls a visitor may not use.
2. **The Server Actions** re-check the caller's role before touching the database.
3. **Postgres row level security** refuses the write regardless of either, which is what
   makes a hand-crafted request fail the same way a misused button would.

Verified: a signed-in `user` attempting a direct insert is rejected with
`42501 new row violates row-level security policy`.

---

## Running it locally

Dependencies are managed with [devenv](https://devenv.sh/), and the package manager is
[bun](https://bun.sh/). With devenv installed, everything else is handled for you:

```bash
devenv shell -- bun install
devenv shell -- bun run dev        # http://localhost:3000
```

Other commands:

```bash
devenv shell -- bun run lint       # ESLint
devenv shell -- bunx tsc --noEmit  # type check
devenv shell -- bun run build      # production build
```

### Environment variables

Create a `.env` file in the project root (it is gitignored — never commit it):

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your publishable key>
```

Both are safe to expose to the browser: the publishable key grants only what row level
security allows. No secret/service-role key is used anywhere in this project.

---

## Setting up the database

Apply the migrations in order, then the seed:

```
supabase/migrations/0001_init.sql                 tables + constraints
supabase/migrations/0002_auth_and_rls.sql         signup trigger, is_admin(), RLS policies
supabase/migrations/0003_save_movie_rpc.sql       atomic save_movie()
supabase/migrations/0004_policy_hardening.sql     tightened grants and per-command policies
supabase/migrations/0005_save_movie_optional_id.sql   save_movie() signature with optional id
supabase/seed.sql                                 8 sample films
```

In the Supabase dashboard, go to **Authentication → Sign In / Providers** and turn
**Confirm email** *off*. Signup returns no session until you do, and the portal will tell
you so rather than pretending you are signed in.

### Making yourself an administrator

Signup deliberately offers no choice of role — everyone starts as `user`. Promotion is a
manual database step, so nobody can grant themselves write access through the UI:

```sql
update profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Sign out and back in, and the add/edit/delete controls appear.

---

## How it is put together

```
app/
  page.tsx              the movies list page — add, edit and delete all live here
  layout.tsx            navbar + footer around every page
  login/, signup/       the only other routes
  actions/              Server Actions: auth.ts, movies.ts
components/
  Navbar.tsx            static navbar, with a session-aware auth slot
  Footer.tsx            company and contact information
  auth/                 LoginForm, SignupForm, SignOutButton
  movies/               MovieList, MovieCard, MovieForm, CastField, DeleteMovieButton
lib/
  schemas.ts            zod rules shared by browser and server
  guards.ts             session and role resolution
  movies.ts             database rows → flat view model
  errors.ts             Postgres error codes → readable sentences
  form-state.ts         form state shapes
utils/supabase/         browser and server Supabase clients
proxy.ts                session refresh (Next 16's replacement for middleware.ts)
supabase/               migrations and seed
```

### Notes on a few decisions

**Actors are a separate table, not a text column.** `movies`, `actors` and `movie_actors`
model a many-to-many relationship, so Michael Caine is one row referenced by three films.
Removing him from one film leaves the other two untouched.

**Saving a film is a single database call.** `save_movie()` inserts or updates the film,
finds-or-creates each actor and replaces the cast in one transaction. The obvious
alternative — three sequential calls from the client — can fail halfway and leave a film
with no cast. It runs as `security invoker`, so row level security still applies to whoever
called it.

**Validation runs twice, from one definition.** The zod schemas in `lib/schemas.ts` are
imported by both the form and the Server Action. The browser copy gives instant feedback;
the server copy is the one that counts, because a Server Action can be posted to without
going through the form at all. The database `CHECK` constraints and unique indexes are the
final backstop, and their error codes are translated into readable sentences by
`lib/errors.ts`.

**This is Next.js 16.** Middleware is now `proxy.ts`. If you are working from older
tutorials, check `node_modules/next/dist/docs/` before assuming an API still exists.

---

## Validation rules

| Field | Rule |
|---|---|
| Title | Required, 1–200 characters, trimmed |
| Release year | Required, four digits, between 1888 and 2100 |
| Actors | At least one, at most 50; duplicates collapsed case-insensitively |
| Title + year | Must be unique across the catalogue |
| Password (signup) | At least 8 characters |

1888 is the year of *Roundhay Garden Scene*, the earliest surviving film. The same bound
appears in the zod schema and in the database `CHECK` constraint, so the two cannot drift.

---

## Deployment

Deployed on Vercel at <https://assignment-3-nu-pink.vercel.app>, built from the `main`
branch of this repository — pushing to `main` triggers a new deployment.

To deploy your own copy:

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` under
   **Settings → Environment Variables**.
3. Deploy. No build configuration is needed — Vercel detects Next.js automatically.

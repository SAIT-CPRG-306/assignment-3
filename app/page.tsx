/**
 * page.tsx (/) — the movies list page
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   The main screen of the IMR portal and the page the assignment is built
 *   around. Its inputs are the visitor's session and the movie catalogue, both
 *   fetched on the server before any HTML is sent; the processing works out
 *   whether that visitor is an administrator and, if so, includes the "Add a
 *   movie" form above the listing; the output is the complete page — the shared
 *   navbar and footer come from the root layout, and the catalogue itself is
 *   rendered by MovieList, where each film shows its title, its cast and its
 *   release year. Everything the assignment asks for lives on this one page:
 *   adding happens in the form at the top, editing and deleting happen in place
 *   on each card, so an administrator never has to navigate away to make a
 *   change. Signed-out visitors get the same catalogue with none of the
 *   controls, which is the two-tier access model the scenario describes.
 */

import Link from "next/link";
import { getSession } from "@/lib/guards";
import { listMovies } from "@/lib/movies";
import MovieList from "@/components/movies/MovieList";
import MovieForm from "@/components/movies/MovieForm";

// The catalogue changes whenever an administrator saves, and every visitor must
// see that immediately, so this page is rendered per request rather than cached.
export const dynamic = "force-dynamic";

export default async function MoviesPage() {
  const session = await getSession();
  const movies = await listMovies();
  const isAdmin = session?.profile.role === "admin";

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      {/* --- Page heading -------------------------------------------------- */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Movie catalogue</h1>
        <p className="mt-2 text-slate-600">
          Every film available to rent from Internet Movies Rental.
        </p>

        {/* Tells each kind of visitor what they can do here, so the difference
            between the two roles is stated rather than left to be discovered. */}
        {!session && (
          <p className="mt-4 rounded-md bg-blue-50 px-4 py-3 text-sm text-blue-900">
            You are browsing as a guest.{" "}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>{" "}
            as an administrator to add, edit or delete films.
          </p>
        )}

        {session && !isAdmin && (
          <p className="mt-4 rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-700">
            Signed in as <span className="font-semibold">{session.user.email}</span>. Your
            account has read-only access — only administrators can change the catalogue.
          </p>
        )}
      </header>

      {/* --- Add a movie (administrators only) ----------------------------- */}
      {isAdmin && (
        <section
          id="add-movie"
          className="mb-10 scroll-mt-24 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-1 text-xl font-bold text-slate-900">Add a movie</h2>
          <p className="mb-5 text-sm text-slate-600">
            New films appear in the catalogue below as soon as they are saved.
          </p>

          <MovieForm />
        </section>
      )}

      {/* --- The catalogue -------------------------------------------------- */}
      <section id="catalogue" className="scroll-mt-24">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Films</h2>
        <MovieList movies={movies} isAdmin={isAdmin} />
      </section>
    </main>
  );
}

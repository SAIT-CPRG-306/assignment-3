/**
 * MovieList.tsx — the catalogue listing
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Renders every film in the catalogue as a list of cards. The inputs are the
 *   movies loaded on the server and whether the current visitor is an
 *   administrator; the processing is limited to choosing between the empty
 *   state and the list itself, and passing each film to a MovieCard; the output
 *   is an ordered listing with a count in the heading. This stays a Server
 *   Component — it holds no state and handles no clicks, so none of it needs to
 *   be sent to the browser as JavaScript; only the individual cards, which do
 *   track whether they are being edited, are Client Components. The empty state
 *   is worded differently for an administrator, who can do something about it,
 *   than for a visitor, who cannot.
 */

import MovieCard from "@/components/movies/MovieCard";
import type { Movie } from "@/lib/movies";

export default function MovieList({
  movies,
  isAdmin,
}: {
  movies: Movie[];
  isAdmin: boolean;
}) {
  // --- Empty catalogue ------------------------------------------------------
  if (movies.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="font-medium text-slate-700">No films in the catalogue yet.</p>
        <p className="mt-1 text-sm text-slate-500">
          {isAdmin
            ? "Use the “Add a movie” form above to create the first one."
            : "Check back soon — an administrator has not added any films yet."}
        </p>
      </div>
    );
  }

  // --- The listing ----------------------------------------------------------
  return (
    <>
      <p className="mb-4 text-sm text-slate-600">
        {movies.length} {movies.length === 1 ? "film" : "films"}, newest release first.
      </p>

      <ul className="flex flex-col gap-4">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} isAdmin={isAdmin} />
        ))}
      </ul>
    </>
  );
}

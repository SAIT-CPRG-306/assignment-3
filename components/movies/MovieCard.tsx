/**
 * MovieCard.tsx — one film in the catalogue
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Displays a single film and, for an administrator, the controls that change
 *   it. The inputs are the movie itself and whether the current visitor is an
 *   administrator; the processing keeps one piece of state — whether this card
 *   is currently being edited — and swaps the read-only view for an inline
 *   MovieForm when it is; the output is either the film's title, release year
 *   and cast, or that form. Editing happens in place rather than on a separate
 *   page so the administrator never loses their position in the list. The Edit
 *   and Delete controls are simply not rendered for anyone who is not an
 *   administrator, but that is presentation only: the Server Actions re-check
 *   the caller's role and the database's row level security refuses the write
 *   regardless of what the browser chooses to display.
 */

"use client";

import { useState } from "react";
import MovieForm from "@/components/movies/MovieForm";
import DeleteMovieButton from "@/components/movies/DeleteMovieButton";
import type { Movie } from "@/lib/movies";

export default function MovieCard({
  movie,
  isAdmin,
}: {
  movie: Movie;
  isAdmin: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);

  // --- Edit mode: the card becomes the form --------------------------------
  if (isEditing) {
    return (
      <li className="rounded-lg border border-blue-300 bg-blue-50/40 p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold tracking-wide text-blue-900 uppercase">
          Editing “{movie.title}”
        </h3>

        <MovieForm
          movie={movie}
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  // --- Normal mode: the film as everyone sees it ---------------------------
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-lg font-bold text-slate-900">
          {movie.title}{" "}
          <span className="font-medium text-slate-500">({movie.releaseYear})</span>
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          {movie.actors.length === 1 ? "Actor" : "Actors"}
        </p>

        {movie.actors.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {movie.actors.map((actorName) => (
              <li
                key={actorName}
                className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-700"
              >
                {actorName}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-slate-400 italic">No cast recorded.</p>
        )}
      </div>

      {/* Administrator-only controls. */}
      {isAdmin && (
        <div className="flex shrink-0 items-start gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-md border border-blue-300 px-3 py-1 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-50"
          >
            Edit
          </button>

          <DeleteMovieButton movieId={movie.id} title={movie.title} />
        </div>
      )}
    </li>
  );
}

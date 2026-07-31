/**
 * DeleteMovieButton.tsx — removes a film, with a confirmation step
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Deletes a single film from the catalogue. The input is the id of the movie
 *   the button belongs to; the processing asks the administrator to confirm,
 *   then posts that id to the deleteMovie Server Action, which checks their
 *   role and issues the delete; the output is the button in one of its two
 *   states, plus an error message if the database refused. Deleting is the one
 *   irreversible thing this portal can do, so it takes two deliberate clicks
 *   rather than one — the first swaps the button for an explicit "Delete
 *   permanently" and a way out. That confirmation is rendered inline rather
 *   than raised as a browser confirm() dialog, because a native dialog blocks
 *   the page and cannot be styled, labelled with the film's title, or dismissed
 *   with the keyboard the way this can.
 */

"use client";

import { useActionState, useState } from "react";
import { deleteMovie } from "@/app/actions/movies";
import { EMPTY_MOVIE_STATE } from "@/lib/form-state";

export default function DeleteMovieButton({
  movieId,
  title,
}: {
  movieId: string;
  title: string;
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [state, formAction, isPending] = useActionState(deleteMovie, EMPTY_MOVIE_STATE);

  // --- First click: ask, do not act ----------------------------------------
  if (!isConfirming) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          className="rounded-md border border-red-300 px-3 py-1 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
        >
          Delete
        </button>

        {/* A failure from a previous attempt survives the reset to this state. */}
        {state.error && (
          <span role="alert" className="text-sm text-red-600">
            {state.error}
          </span>
        )}
      </div>
    );
  }

  // --- Second click: actually delete ----------------------------------------
  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="id" value={movieId} />

      <p className="text-sm text-slate-700">
        Delete <span className="font-semibold">{title}</span>?
      </p>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-red-700 px-3 py-1 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Deleting…" : "Delete permanently"}
        </button>

        <button
          type="button"
          onClick={() => setIsConfirming(false)}
          disabled={isPending}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>

      {state.error && (
        <span role="alert" className="text-sm text-red-600">
          {state.error}
        </span>
      )}
    </form>
  );
}

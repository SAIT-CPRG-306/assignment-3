/**
 * MovieForm.tsx — the add and edit form for a film
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   One form used for both jobs: passed a movie it edits that film, passed
 *   nothing it adds a new one. The inputs are a title, a release year and a box
 *   of actor names separated by new lines or commas; the processing runs the
 *   shared zod schema in the browser first so mistakes are reported instantly
 *   without a round trip, then hands the same data to the saveMovie Server
 *   Action, which validates it a second time and writes it; the output is
 *   either the saved film and a cleared form, or messages under whichever
 *   fields need fixing. Running the identical schema on both sides is what
 *   stops the browser and the server disagreeing about what is valid, and the
 *   server's copy is the one that counts because a Server Action can be POSTed
 *   to without going through this form at all.
 */

"use client";

import { useActionState, useEffect, useRef } from "react";
import { saveMovie } from "@/app/actions/movies";
import { EMPTY_MOVIE_STATE, type MovieFormState } from "@/lib/form-state";
import CastField from "@/components/movies/CastField";
import {
  movieSchema,
  parseActorList,
  validate,
  EARLIEST_RELEASE_YEAR,
  LATEST_RELEASE_YEAR,
} from "@/lib/schemas";
import type { Movie } from "@/lib/movies";

const inputClasses =
  "rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none";

/**
 * The action state, plus a tally of successful saves. That tally is what
 * re-keys the cast field so it remounts empty after an add — deriving the
 * reset from state during render, rather than reaching in from an effect.
 */
type FormState = MovieFormState & { savedCount: number };

const INITIAL_STATE: FormState = { ...EMPTY_MOVIE_STATE, savedCount: 0 };

export default function MovieForm({
  movie,
  onSaved,
  onCancel,
}: {
  /** The film being edited. Omit to add a new one. */
  movie?: Movie;
  /** Called once after a successful save. */
  onSaved?: () => void;
  /** Shows a Cancel button when provided. */
  onCancel?: () => void;
}) {
  const isEditing = Boolean(movie);
  const formRef = useRef<HTMLFormElement>(null);

  // The Server Action is wrapped so the same rules run in the browser first.
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (previousState, formData) => {
      const check = validate(movieSchema, {
        title: String(formData.get("title") ?? ""),
        releaseYear: String(formData.get("releaseYear") ?? ""),
        actors: parseActorList(String(formData.get("actors") ?? "")),
      });

      if (!check.success) {
        return {
          status: "error",
          error: null,
          fieldErrors: check.fieldErrors,
          savedCount: previousState.savedCount,
        };
      }

      const result = await saveMovie(previousState, formData);
      return {
        ...result,
        savedCount: previousState.savedCount + (result.status === "success" ? 1 : 0),
      };
    },
    INITIAL_STATE
  );

  // --- React to a successful save -------------------------------------------
  // Clearing the uncontrolled inputs is a DOM operation, and telling the parent
  // is a message to something outside this component; both belong in an effect.
  // The controlled cast field resets by remounting on its key instead.
  // useActionState returns a new object per submission, so comparing identity
  // is what stops this running again on an unrelated re-render.
  const handledState = useRef<FormState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || handledState.current === state) return;
    handledState.current = state;

    // Adding: clear the form so the next film can be typed straight in.
    // Editing: leave the values alone — the parent closes the form.
    if (!isEditing) formRef.current?.reset();

    onSaved?.();
  }, [state, isEditing, onSaved]);

  const showAddedConfirmation = !isEditing && state.status === "success";

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      {/* Present only when editing; its absence is what makes saveMovie insert. */}
      {movie && <input type="hidden" name="id" value={movie.id} />}

      {/* --- Title ------------------------------------------------------ */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700">Title</span>
        <input
          name="title"
          type="text"
          defaultValue={movie?.title ?? ""}
          placeholder="e.g. The Shawshank Redemption"
          className={inputClasses}
        />
        {state.fieldErrors.title && (
          <span role="alert" className="text-sm text-red-600">
            {state.fieldErrors.title}
          </span>
        )}
      </label>

      {/* --- Release year ----------------------------------------------- */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700">Release year</span>
        <input
          name="releaseYear"
          type="text"
          inputMode="numeric"
          defaultValue={movie?.releaseYear ?? ""}
          placeholder="e.g. 1994"
          className={`${inputClasses} sm:max-w-40`}
        />
        <span className="text-xs text-slate-500">
          Between {EARLIEST_RELEASE_YEAR} and {LATEST_RELEASE_YEAR}.
        </span>
        {state.fieldErrors.releaseYear && (
          <span role="alert" className="text-sm text-red-600">
            {state.fieldErrors.releaseYear}
          </span>
        )}
      </label>

      {/* --- Cast -------------------------------------------------------- */}
      {/* The key is what clears this after an add: a new savedCount remounts it. */}
      <CastField
        key={state.savedCount}
        defaultValue={movie ? movie.actors.join("\n") : ""}
        error={state.fieldErrors.actors}
      />

      {/* --- Whole-form messages ----------------------------------------- */}
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {showAddedConfirmation && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Film added to the catalogue.
        </p>
      )}

      {/* --- Actions ----------------------------------------------------- */}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-blue-900 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving…" : isEditing ? "Save changes" : "Add movie"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/**
 * movies.ts — Server Actions for adding, editing and deleting films
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   The write half of the catalogue. The input to saveMovie is the FormData
 *   from the add or edit form — a title, a release year and a block of actor
 *   names — plus an optional id that decides whether this is a new film or a
 *   change to an existing one; the processing confirms the caller is an
 *   administrator, validates the values with the shared zod schema, and calls
 *   the save_movie database routine so the film and its whole cast are written
 *   in a single transaction; the output is a form state carrying either success
 *   or a message explaining what to fix. deleteMovie follows the same shape for
 *   removals, where the join rows are cleaned up by the foreign keys rather than
 *   by anything here. The permission check at the top of each action produces a
 *   readable message, but it is not what secures the data — Server Actions are
 *   reachable by direct POST, so the database's row level security policies stay
 *   the real boundary and would refuse a non-admin even if this check vanished.
 */

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { getAdminSession } from "@/lib/guards";
import { describeDatabaseError } from "@/lib/errors";
import { movieSchema, parseActorList, validate } from "@/lib/schemas";
// A "use server" module may only export async functions, so the state shape and
// its empty value live in lib/form-state.ts rather than here.
import type { MovieFormState } from "@/lib/form-state";

const NOT_ADMIN_MESSAGE =
  "Only administrators can change the catalogue. Sign in with an administrator account.";

// -----------------------------------------------------------------------------
// Add or update a movie
// -----------------------------------------------------------------------------
export async function saveMovie(
  _previousState: MovieFormState,
  formData: FormData
): Promise<MovieFormState> {
  // --- Step 1: is the caller allowed to be here at all? ---------------------
  const admin = await getAdminSession();
  if (!admin) {
    return { status: "error", error: NOT_ADMIN_MESSAGE, fieldErrors: {} };
  }

  // --- Step 2: validate the submitted values -------------------------------
  // The browser checked these too, but a Server Action can be POSTed to
  // directly, so whatever arrives here is treated as untrusted.
  const parsed = validate(movieSchema, {
    title: String(formData.get("title") ?? ""),
    releaseYear: String(formData.get("releaseYear") ?? ""),
    actors: parseActorList(String(formData.get("actors") ?? "")),
  });

  if (!parsed.success) {
    return { status: "error", error: null, fieldErrors: parsed.fieldErrors };
  }

  // --- Step 3: write the movie and its cast in one transaction -------------
  // An empty id means "add a new film"; save_movie treats a missing p_id as an
  // insert, so the argument is only included when editing.
  const movieId = String(formData.get("id") ?? "").trim();
  const supabase = await createClient();

  const { error } = await supabase.rpc("save_movie", {
    p_title: parsed.data.title,
    p_release_year: parsed.data.releaseYear,
    p_actors: parsed.data.actors,
    ...(movieId ? { p_id: movieId } : {}),
  });

  if (error) {
    // The developer-facing detail stays in the server log; the visitor gets a
    // sentence they can act on.
    console.error("save_movie failed:", error);
    return { status: "error", error: describeDatabaseError(error), fieldErrors: {} };
  }

  // --- Step 4: refresh the catalogue the home page is showing --------------
  revalidatePath("/");
  return { status: "success", error: null, fieldErrors: {} };
}

// -----------------------------------------------------------------------------
// Delete a movie
// -----------------------------------------------------------------------------
export async function deleteMovie(
  _previousState: MovieFormState,
  formData: FormData
): Promise<MovieFormState> {
  const admin = await getAdminSession();
  if (!admin) {
    return { status: "error", error: NOT_ADMIN_MESSAGE, fieldErrors: {} };
  }

  const movieId = String(formData.get("id") ?? "").trim();
  if (!movieId) {
    return { status: "error", error: "No film was selected for deletion.", fieldErrors: {} };
  }

  const supabase = await createClient();

  // The movie_actors rows go with it: both foreign keys are ON DELETE CASCADE,
  // so no orphaned cast entries can be left behind.
  const { error } = await supabase.from("movies").delete().eq("id", movieId);

  if (error) {
    console.error("Failed to delete movie:", error);
    return { status: "error", error: describeDatabaseError(error), fieldErrors: {} };
  }

  revalidatePath("/");
  return { status: "success", error: null, fieldErrors: {} };
}

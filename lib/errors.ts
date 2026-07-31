/**
 * errors.ts — turn database errors into sentences a user can act on
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Postgres reports problems as five-character SQLSTATE codes and messages
 *   written for developers, such as 'duplicate key value violates unique
 *   constraint "movies_title_year_key"'. Showing that to someone adding a film
 *   would be unhelpful and would leak the shape of the schema. The input here is
 *   the error object supabase-js returns; the processing matches its code
 *   against the specific failures this portal can actually provoke; the output
 *   is a plain-English sentence naming what went wrong and what to do about it.
 *   Anything unrecognised falls back to a generic message, and the caller is
 *   expected to log the original to the server console so the detail is never
 *   simply lost.
 */

import type { PostgrestError } from "@supabase/supabase-js";

/**
 * Maps a Postgres error to a message safe to show a visitor.
 *
 * The codes handled here, in the order they are most likely to be hit:
 *  - 23505 unique_violation        — the movies_title_year_key index fired
 *  - 42501 insufficient_privilege  — row level security refused a non-admin
 *  - P0002 no_data_found           — save_movie raised this for a missing row
 *  - 23514 check_violation         — a CHECK constraint bound was exceeded
 *  - 23503 foreign_key_violation   — the movie was deleted mid-edit
 *  - 22P02 invalid_text_representation — a malformed uuid or number
 */
export function describeDatabaseError(error: PostgrestError): string {
  switch (error.code) {
    case "23505":
      return "That film is already in the catalogue — a movie with this title and release year exists.";

    case "42501":
      return "You do not have permission to change the catalogue. Only administrators can.";

    case "P0002":
      return "That film could not be found. It may have been deleted by another administrator.";

    case "23514":
      return "One of those values is outside the range the catalogue allows. Check the release year.";

    case "23503":
      return "That film no longer exists, so it could not be updated.";

    case "22P02":
      return "Part of that request was malformed. Please reload the page and try again.";

    default:
      return "The catalogue could not be updated. Please try again.";
  }
}

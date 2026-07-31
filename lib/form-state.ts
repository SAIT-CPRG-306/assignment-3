/**
 * form-state.ts — the shapes the forms and Server Actions pass between them
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Holds the small types and starting values that describe what a form knows
 *   after a submission: whether it succeeded, a message about the submission as
 *   a whole, and messages against individual fields. There is no processing
 *   here — the input and the output are the same declarations, shared so that a
 *   Client Component and the Server Action it calls cannot drift apart on what
 *   they are exchanging. These live in their own module for a concrete reason:
 *   a file marked "use server" is only allowed to export async functions, so the
 *   EMPTY_* constants below cannot sit alongside the actions that use them, and
 *   putting them here keeps that constraint from leaking into every import.
 */

import type { AuthFieldErrors, MovieFieldErrors } from "@/lib/schemas";

/** Whether the last submission was attempted, and how it went. */
export type FormStatus = "idle" | "success" | "error";

// -----------------------------------------------------------------------------
// Movie add / edit / delete forms
// -----------------------------------------------------------------------------
export type MovieFormState = {
  status: FormStatus;
  /** A problem with the submission as a whole, such as a refused permission. */
  error: string | null;
  /** Problems with individual inputs, keyed by field name. */
  fieldErrors: MovieFieldErrors;
};

export const EMPTY_MOVIE_STATE: MovieFormState = {
  status: "idle",
  error: null,
  fieldErrors: {},
};

// -----------------------------------------------------------------------------
// Sign in / sign up forms
// -----------------------------------------------------------------------------
export type AuthFormState = {
  error: string | null;
  fieldErrors: AuthFieldErrors;
};

export const EMPTY_AUTH_STATE: AuthFormState = { error: null, fieldErrors: {} };

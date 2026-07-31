/**
 * schemas.ts — validation rules shared by the browser and the server
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Defines every rule the portal applies to data a user types, using zod. The
 *   inputs are the raw strings that come out of an HTML form; the processing
 *   trims them, coerces the release year from text to a number, and checks each
 *   value against the same bounds the database enforces; the output is either a
 *   clean, correctly typed object or a map of field name to error message that
 *   the form renders underneath the offending input. The same schemas are
 *   imported by the Client Components, which run them on every keystroke-free
 *   submit for instant feedback, and by the Server Actions, which run them
 *   again because anything arriving at the server is untrusted no matter what
 *   the browser claims to have checked. Keeping one definition for both means
 *   the two layers can never drift apart.
 */

import { z } from "zod";

// -----------------------------------------------------------------------------
// Shared bounds
// These deliberately mirror the CHECK constraints in supabase/migrations/
// 0001_init.sql. 1888 is the year of Roundhay Garden Scene, the earliest
// surviving film; 2100 is an arbitrary far-future ceiling that still rejects
// obvious typos such as a four-digit year entered as 20100.
// -----------------------------------------------------------------------------
export const EARLIEST_RELEASE_YEAR = 1888;
export const LATEST_RELEASE_YEAR = 2100;
export const MAX_TITLE_LENGTH = 200;
export const MAX_ACTOR_NAME_LENGTH = 120;
export const MAX_CAST_SIZE = 50;

// -----------------------------------------------------------------------------
// Movie
// -----------------------------------------------------------------------------
export const movieSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`),

  // Form fields always arrive as strings, so the value is coerced before the
  // numeric checks run. An empty or non-numeric entry fails the first check
  // rather than silently becoming NaN or 0.
  releaseYear: z
    .string()
    .trim()
    .min(1, "Release year is required.")
    .regex(/^\d{1,4}$/, "Release year must be a four-digit number.")
    .transform(Number)
    .refine(
      (year) => year >= EARLIEST_RELEASE_YEAR && year <= LATEST_RELEASE_YEAR,
      `Release year must be between ${EARLIEST_RELEASE_YEAR} and ${LATEST_RELEASE_YEAR}.`
    ),

  actors: z
    .array(z.string().trim().min(1).max(MAX_ACTOR_NAME_LENGTH))
    .min(1, "Add at least one actor.")
    .max(MAX_CAST_SIZE, `A film may list at most ${MAX_CAST_SIZE} actors.`),
});

export type MovieInput = z.input<typeof movieSchema>;
export type MovieValues = z.output<typeof movieSchema>;

/** Field names the movie form can show an error against. */
export type MovieField = keyof MovieInput;
export type MovieFieldErrors = Partial<Record<MovieField, string>>;

// -----------------------------------------------------------------------------
// Authentication
// -----------------------------------------------------------------------------
export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const signUpSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  fullName: z
    .string()
    .trim()
    .max(100, "Name must be 100 characters or fewer.")
    .optional(),
});

export type SignInInput = z.input<typeof signInSchema>;
export type SignUpInput = z.input<typeof signUpSchema>;
export type AuthField = "email" | "password" | "fullName";
export type AuthFieldErrors = Partial<Record<AuthField, string>>;

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

/**
 * Runs a schema and flattens any failure into a plain { field: message } map,
 * keeping only the first message per field so a form never stacks three
 * complaints under one input. Returns the parsed data on success.
 */
export function validate<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown
):
  | { success: true; data: z.output<Schema> }
  | { success: false; fieldErrors: Record<string, string> } {
  const result = schema.safeParse(input);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors };
}

/**
 * Splits the cast textarea into a clean list of names: one per line or comma,
 * trimmed, blanks dropped, and duplicates removed case-insensitively so
 * "Brad Pitt" typed twice does not try to link the same actor to the film
 * twice. Exported so the form and the Server Action parse the field the same
 * way.
 */
export function parseActorList(raw: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];

  for (const part of raw.split(/[\n,]/)) {
    const name = part.trim().replace(/\s+/g, " ");
    if (!name) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    names.push(name);
  }

  return names;
}

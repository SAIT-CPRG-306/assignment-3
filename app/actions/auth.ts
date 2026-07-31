/**
 * auth.ts — Server Actions for signing up, signing in and signing out
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Handles the three things a visitor can do with an account. The input to
 *   each action is the FormData posted by the matching form; the processing
 *   validates those raw strings against the zod schemas, asks Supabase to
 *   create or verify the credentials, and translates any failure into a message
 *   the form can display; the output is either an updated form state describing
 *   what went wrong, or a redirect once the session cookie has been written.
 *   These run only on the server, so the password never passes through any code
 *   the browser can inspect. A failed sign-in is an ordinary outcome rather than
 *   a crash, so these return errors instead of throwing them — and the message
 *   deliberately does not say whether it was the email or the password that was
 *   wrong, which would otherwise let someone probe for registered addresses.
 */

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { safeNextPath } from "@/lib/guards";
import {
  signInSchema,
  signUpSchema,
  validate,
  type AuthFieldErrors,
} from "@/lib/schemas";

/** What the auth forms render: a whole-form error, or per-field messages. */
export type AuthFormState = {
  error: string | null;
  fieldErrors: AuthFieldErrors;
};

export const EMPTY_AUTH_STATE: AuthFormState = { error: null, fieldErrors: {} };

// -----------------------------------------------------------------------------
// Sign in
// -----------------------------------------------------------------------------
export async function signIn(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = validate(signInSchema, {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: null, fieldErrors: parsed.fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // Intentionally vague: naming which half was wrong would confirm to a
    // stranger whether an address has an account here.
    return { error: "Incorrect email or password.", fieldErrors: {} };
  }

  // The layout renders the navbar's signed-in state, so it has to re-render.
  revalidatePath("/", "layout");

  // redirect() throws a control-flow exception, so nothing after it runs and it
  // must stay outside any try/catch that would swallow it.
  redirect(safeNextPath(formData.get("next")?.toString()));
}

// -----------------------------------------------------------------------------
// Sign up
// -----------------------------------------------------------------------------
export async function signUp(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const fullNameEntry = String(formData.get("fullName") ?? "").trim();

  const parsed = validate(signUpSchema, {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    fullName: fullNameEntry || undefined,
  });

  if (!parsed.success) {
    return { error: null, fieldErrors: parsed.fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    // Read back by the on_auth_user_created trigger to fill in profiles.full_name.
    options: parsed.data.fullName
      ? { data: { full_name: parsed.data.fullName } }
      : undefined,
  });

  if (error) {
    const alreadyRegistered =
      error.code === "user_already_exists" || error.message.includes("already registered");

    return {
      error: alreadyRegistered
        ? "An account with that email already exists. Try signing in instead."
        : "That account could not be created. Please try again.",
      fieldErrors: alreadyRegistered ? { email: "Already registered." } : {},
    };
  }

  // With email confirmation switched off in the Supabase dashboard, signUp
  // returns a live session and the visitor is signed in immediately. If the
  // setting is still on, there is no session yet — say so rather than
  // redirecting them to a page that will treat them as signed out.
  if (!data.session) {
    return {
      error: "Account created. Check your email for a confirmation link before signing in.",
      fieldErrors: {},
    };
  }

  revalidatePath("/", "layout");
  redirect(safeNextPath(formData.get("next")?.toString()));
}

// -----------------------------------------------------------------------------
// Sign out
// -----------------------------------------------------------------------------
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/");
}

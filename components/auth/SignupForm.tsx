/**
 * SignupForm.tsx — new account registration form
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Renders the form that creates a new IMR account. The inputs are an optional
 *   full name, an email address and a password of at least eight characters;
 *   the processing posts them to the signUp Server Action, which creates the
 *   account in Supabase and lets the database trigger give it the default
 *   `user` role; the output is a redirect to the catalogue once the session
 *   exists, or an error message when the address is already registered. The
 *   minLength attribute mirrors the eight-character rule in the zod schema so
 *   the browser can complain instantly, but the server enforces it again
 *   because attribute checks are trivially bypassed. New accounts can browse
 *   the catalogue but never modify it — promotion to administrator is a
 *   deliberate manual step, which is why nothing here offers a choice of role.
 */

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/actions/auth";
import { EMPTY_AUTH_STATE } from "@/lib/form-state";

export default function SignupForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(signUp, EMPTY_AUTH_STATE);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700">
          Full name <span className="font-normal text-slate-400">(optional)</span>
        </span>
        <input
          name="fullName"
          type="text"
          autoComplete="name"
          maxLength={100}
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        />
        {state.fieldErrors.fullName && (
          <span className="text-sm text-red-600">{state.fieldErrors.fullName}</span>
        )}
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        />
        {state.fieldErrors.email && (
          <span className="text-sm text-red-600">{state.fieldErrors.email}</span>
        )}
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        />
        <span className="text-xs text-slate-500">At least 8 characters.</span>
        {state.fieldErrors.password && (
          <span className="text-sm text-red-600">{state.fieldErrors.password}</span>
        )}
      </label>

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-blue-900 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Creating account…" : "Create account"}
      </button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-blue-800 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

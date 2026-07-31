/**
 * LoginForm.tsx — email and password sign-in form
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Renders the sign-in form and reports back whatever the server made of it.
 *   The inputs are an email address and a password typed by the visitor, plus
 *   the path they were heading for before being asked to sign in; the
 *   processing hands them to the signIn Server Action through React's
 *   useActionState hook, which also tracks whether that request is still in
 *   flight; the output is either a redirect performed by the action or an error
 *   message rendered above the button. The browser's own required and type
 *   checks catch empty or obviously malformed entries before a request is even
 *   made, and the zod schema on the server re-checks everything regardless.
 *   The submit button disables itself while pending so an impatient double
 *   click cannot fire two sign-in attempts.
 */

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { EMPTY_AUTH_STATE } from "@/lib/form-state";

export default function LoginForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(signIn, EMPTY_AUTH_STATE);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Where to send the visitor afterwards; already sanitised by the page. */}
      <input type="hidden" name="next" value={next} />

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
          autoComplete="current-password"
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        />
        {state.fieldErrors.password && (
          <span className="text-sm text-red-600">{state.fieldErrors.password}</span>
        )}
      </label>

      {/* role="alert" so a screen reader announces the failure immediately. */}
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
        {isPending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-center text-sm text-slate-600">
        No account yet?{" "}
        <Link href="/signup" className="font-medium text-blue-800 hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
}

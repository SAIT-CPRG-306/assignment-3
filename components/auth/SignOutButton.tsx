/**
 * SignOutButton.tsx — ends the current session
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   A single button that signs the current visitor out. The input is the click
 *   itself; the processing submits a form straight to the signOut Server
 *   Action, which clears the Supabase session cookie and sends the visitor back
 *   to the catalogue; the output is the rendered button. This is deliberately a
 *   form rather than an onClick handler: signing out changes server state, so
 *   it must be a POST rather than something a stray link preview or prefetch
 *   could trigger, and building it this way means it still works if JavaScript
 *   has not loaded. Because it needs no browser-side state it stays a Server
 *   Component, so none of this ships to the browser as JavaScript at all.
 */

import { signOut } from "@/app/actions/auth";

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-full border border-blue-300 px-3 py-1 text-sm font-medium text-blue-100 transition-colors hover:bg-blue-800 hover:text-white"
      >
        Sign out
      </button>
    </form>
  );
}

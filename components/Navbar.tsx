/**
 * Navbar.tsx — the site header
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   The custom navigation bar shown at the top of every page. The input is the
 *   current session, passed down from the root layout so this component does
 *   not have to fetch it again; the processing decides which links to show —
 *   an "Add movie" jump link only appears for an administrator, and the
 *   right-hand side switches between sign in / sign up links and the signed-in
 *   account's email; the output is the rendered header. Showing the account's
 *   role next to their email makes the two-tier permission model visible rather
 *   than something the visitor has to infer from which buttons happen to be
 *   missing. Hiding the admin links is a convenience only — the Server Actions
 *   and the database's row level security are what actually enforce the rules.
 */

import Link from "next/link";
import SignOutButton from "@/components/auth/SignOutButton";
import type { Session } from "@/lib/guards";

export default function Navbar({ session }: { session: Session | null }) {
  const isAdmin = session?.profile.role === "admin";

  return (
    <nav className="bg-blue-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        {/* --- Brand ---------------------------------------------------- */}
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-amber-400 text-sm font-bold text-blue-900 select-none">
            IMR
          </span>
          <span className="text-xl font-bold tracking-tight">Internet Movies Rental</span>
          <span className="hidden text-sm font-medium text-blue-300 sm:block">
            Catalogue Portal
          </span>
        </Link>

        {/* --- Navigation and account state ----------------------------- */}
        <ul className="flex flex-wrap items-center gap-4 text-sm font-medium sm:gap-6">
          <li>
            <Link href="/#catalogue" className="text-blue-200 transition-colors hover:text-white">
              Catalogue
            </Link>
          </li>

          {isAdmin && (
            <li>
              <Link
                href="/#add-movie"
                className="rounded-full bg-amber-400 px-4 py-1.5 font-semibold text-blue-900 transition-colors hover:bg-amber-300"
              >
                Add movie
              </Link>
            </li>
          )}

          {session ? (
            <>
              <li className="flex items-center gap-2 text-blue-200">
                <span className="hidden sm:inline">{session.user.email}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                    isAdmin ? "bg-amber-400 text-blue-900" : "bg-blue-700 text-blue-100"
                  }`}
                >
                  {session.profile.role}
                </span>
              </li>
              <li>
                <SignOutButton />
              </li>
            </>
          ) : (
            <>
              <li>
                <Link href="/login" className="text-blue-200 transition-colors hover:text-white">
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="rounded-full border border-blue-300 px-3 py-1 transition-colors hover:bg-blue-800"
                >
                  Sign up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

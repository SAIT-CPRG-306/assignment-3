/**
 * page.tsx (/login) — the sign-in screen
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Hosts the sign-in form. The input is an optional ?next= query parameter
 *   naming the page the visitor was trying to reach; the processing checks
 *   whether they are already signed in and sanitises that parameter before it
 *   is trusted; the output is either an immediate redirect for someone who
 *   already has a session, or the rendered LoginForm. Sanitising ?next= matters
 *   because an unchecked value is an open redirect — a link to
 *   /login?next=https://example.com would bounce the visitor off-site after a
 *   successful sign-in, and safeNextPath refuses anything that is not a plain
 *   same-site path.
 */

import { redirect } from "next/navigation";
import { getSession, safeNextPath } from "@/lib/guards";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Sign in — IMR Movie Portal" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const destination = safeNextPath(next);

  // Nobody needs to sign in twice.
  const session = await getSession();
  if (session) redirect(destination);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mb-6 text-sm text-slate-600">
          Staff accounts manage the catalogue. Anyone can browse it without signing in.
        </p>

        <LoginForm next={destination} />
      </div>
    </main>
  );
}

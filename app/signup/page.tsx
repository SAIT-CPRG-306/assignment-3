/**
 * page.tsx (/signup) — the account registration screen
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Hosts the form that creates a new IMR account. The input is an optional
 *   ?next= query parameter carried over from wherever the visitor started; the
 *   processing sanitises it and sends anyone who already has a session straight
 *   back to the catalogue; the output is the rendered SignupForm. The copy
 *   states plainly that a new account can browse but not edit, so the
 *   permission model is not a surprise — the database gives every new signup
 *   the `user` role and only an administrator can change that.
 */

import { redirect } from "next/navigation";
import { getSession, safeNextPath } from "@/lib/guards";
import SignupForm from "@/components/auth/SignupForm";

export const metadata = { title: "Create an account — IMR Movie Portal" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const destination = safeNextPath(next);

  const session = await getSession();
  if (session) redirect(destination);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Create an account</h1>
        <p className="mb-6 text-sm text-slate-600">
          New accounts can browse the catalogue. Adding, editing and deleting films is
          reserved for administrators.
        </p>

        <SignupForm next={destination} />
      </div>
    </main>
  );
}

/**
 * guards.ts — who is asking, and are they allowed?
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Answers the two authentication questions the rest of the server-side code
 *   asks. The input is the session cookie on the incoming request; the
 *   processing verifies it with Supabase and then reads the matching profiles
 *   row to find out whether that account is a plain `user` or an `admin`; the
 *   output is a Session object, or null when nobody is signed in. Pages use it
 *   to decide whether to render the add, edit and delete controls at all, and
 *   Server Actions use it to refuse a request before it ever reaches the
 *   database. That refusal is a convenience rather than the security boundary —
 *   the row level security policies in supabase/migrations/ are what actually
 *   stop a non-admin writing, and they apply even to somebody bypassing this
 *   application entirely and calling the REST API by hand.
 */

import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

export type Role = "user" | "admin";

export type Session = {
  user: User;
  profile: {
    fullName: string | null;
    role: Role;
  };
};

/**
 * The current visitor's session, or null when signed out.
 *
 * Uses getUser() rather than getSession() because getUser() re-verifies the
 * token with the Supabase auth server; getSession() would trust whatever the
 * cookie claims, which is not good enough to base a permission check on.
 */
export async function getSession(): Promise<Session | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // The "users can read their own profile" policy scopes this to the caller.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  // A signed-in account with no profile row should be impossible — the
  // on_auth_user_created trigger creates one — but treat it as signed out
  // rather than guessing at a role.
  if (!profile) return null;

  return {
    user,
    profile: {
      fullName: profile.full_name,
      role: profile.role === "admin" ? "admin" : "user",
    },
  };
}

/**
 * The current session only if it belongs to an administrator, otherwise null.
 * Server Actions use this to return a clean "not allowed" message instead of
 * letting the request fall through and surface as a raw database error.
 */
export async function getAdminSession(): Promise<Session | null> {
  const session = await getSession();
  return session?.profile.role === "admin" ? session : null;
}

/**
 * Sanitises a ?next= redirect target so it can only ever point back into this
 * site. Anything absolute, protocol-relative ("//evil.example") or missing
 * falls back to the home page, which closes the open-redirect hole an
 * unchecked value would otherwise open.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/";
}

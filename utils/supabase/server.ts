/**
 * server.ts — Supabase client for code running on the server
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Builds the Supabase client used by Server Components and Server Actions.
 *   The inputs are the same two public environment variables the browser client
 *   uses plus Next.js's request-scoped cookie store; the processing wires that
 *   cookie store into @supabase/ssr so the client can read the visitor's
 *   session out of the incoming request and write a refreshed one back; the
 *   output is a typed client that talks to Postgres as whoever is signed in, so
 *   the row level security policies apply to it exactly as they do to the
 *   browser. Writing cookies is only permitted while rendering a Server Action
 *   or Route Handler, so the setAll callback swallows the error it throws in a
 *   Server Component — proxy.ts refreshes the session on those requests instead.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called while rendering a Server Component, where cookies are
            // read-only. Safe to ignore: proxy.ts refreshes the session cookie
            // on every request before the component ever runs.
          }
        },
      },
    }
  );
}

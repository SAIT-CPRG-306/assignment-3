/**
 * client.ts — Supabase client for code running in the browser
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Builds the Supabase client used by Client Components, which is the half of
 *   the application that runs in the visitor's browser. The inputs are the two
 *   public environment variables in .env — the project URL and the publishable
 *   key; the processing hands them to @supabase/ssr's createBrowserClient,
 *   which stores the signed-in session in a cookie that the server half of the
 *   app can read back; the output is a typed client that knows the shape of
 *   every table in lib/database.types.ts. Only the publishable key is used
 *   here, never a secret one, because anything in this file is shipped to the
 *   browser and is readable by anyone — the database is protected by the row
 *   level security policies in supabase/migrations/, not by hiding the key.
 */

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

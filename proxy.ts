/**
 * proxy.ts — keep the signed-in session alive across requests
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Runs before every matched request reaches a page. The input is the incoming
 *   request and its cookies; the processing asks Supabase to verify the session
 *   token, which transparently exchanges an expired one for a fresh pair; the
 *   output is a response carrying the refreshed cookies so the visitor is not
 *   silently signed out mid-session. Without this, Server Components would keep
 *   reading a stale cookie they are not allowed to rewrite, and an
 *   administrator would appear to lose their permissions after an hour. In
 *   Next.js 16 this file is called proxy.ts; it is the same feature earlier
 *   versions called middleware.ts, renamed rather than changed.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export default async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          // Update the request so anything downstream in this same pass sees
          // the new cookies, then rebuild the response to carry them back to
          // the browser.
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // The call itself is the point: it validates the token and, when it has
  // expired, triggers the refresh that setAll above writes back.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  // Skip static assets and the favicon — refreshing a session for an image
  // request would be wasted work on every page load.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

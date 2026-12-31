import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Route protection proxy:
 * - Protects /products/[id] and /dashboard/* routes.
 * - Redirects unauthenticated users to /login with ?callbackUrl= preserved so they
 *   return to their intended page (e.g. /products/[id]) after signing in.
 */
export async function proxy(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      const loginUrl = new URL("/login", request.url);
      const callbackUrl = request.nextUrl.pathname + request.nextUrl.search;
      loginUrl.searchParams.set("callbackUrl", callbackUrl);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/products/:id*", "/dashboard/:path*"],
};

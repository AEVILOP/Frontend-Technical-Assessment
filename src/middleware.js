import { auth } from "@/auth";
import { NextResponse } from "next/server";

/**
 * Middleware for route protection
 *
 * Rules:
 * - /dashboard/* routes require authentication → redirect to /login if not authenticated
 * - /login is accessible only to unauthenticated users → redirect to /dashboard if already logged in
 * - All other routes pass through
 */
export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");
  const isLoginRoute = nextUrl.pathname === "/login";
  const isRootRoute = nextUrl.pathname === "/";

  // Protect dashboard routes
  if (isDashboardRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl.origin);
    // Preserve the intended destination for post-login redirect
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect logged-in users away from login page
  if (isLoginRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl.origin));
  }

  // Redirect root to dashboard or login based on auth state
  if (isRootRoute) {
    const destination = isLoggedIn ? "/dashboard" : "/login";
    return NextResponse.redirect(new URL(destination, nextUrl.origin));
  }

  return NextResponse.next();
});

// Configure which routes the middleware applies to
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

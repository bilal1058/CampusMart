import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const protectedPrefixes = ["/account", "/vendor", "/admin"];
// Public routes that redirect authenticated users to home
const authRoutes = ["/login", "/register"];

// Internal relative path check to prevent open redirects
function isInternalPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//") && !path.includes("://");
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("campusmart_session")?.value;
  const isAuthenticated = Boolean(session);

  // Auth routes: redirect authenticated users to /
  if (authRoutes.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    if (isAuthenticated) {
      const next = request.nextUrl.searchParams.get("next");
      return NextResponse.redirect(new URL(isInternalPath(next || "") ? next : "/", request.url));
    }
    return NextResponse.next();
  }

  // Protected routes: redirect unauthenticated to /login?next=...
  if (protectedPrefixes.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*", "/login", "/register"],
};

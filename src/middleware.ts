import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = ["/account", "/vendor", "/admin"];
const authRoutes = ["/login", "/register"];

function isInternalPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//") && !path.includes("://");
}

function hasValidSessionCookie(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const json = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    const parsed = JSON.parse(json);
    return Boolean(parsed?.sub && parsed?.role);
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get("campusmart_session")?.value;
  const isAuthenticated = hasValidSessionCookie(token);

  if (authRoutes.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    if (isAuthenticated) {
      const next = request.nextUrl.searchParams.get("next");
      const redirectTo = next && isInternalPath(next) ? next : "/";
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
    return NextResponse.next();
  }

  if (protectedPrefixes.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname + search);
      const res = NextResponse.redirect(loginUrl);
      if (token) res.cookies.delete("campusmart_session");
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*", "/login", "/register"],
};

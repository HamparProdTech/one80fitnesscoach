import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";

/**
 * Simple shared-password gate for /admin and /api/admin.
 * The session cookie's value is just the configured ADMIN_PASSWORD itself,
 * set httpOnly so client JS can never read it — good enough for a single
 * internal coach login, no user accounts needed.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/admin");
  const isPublicAdminRoute = pathname === "/api/admin/login" || pathname === "/api/admin/logout";

  if (isPublicAdminRoute) return NextResponse.next();

  const adminPassword = process.env.ADMIN_PASSWORD;
  const cookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const authed = !!adminPassword && cookie === adminPassword;

  if (authed) return NextResponse.next();

  if (isApi) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = new URL("/admin-login", req.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

import { NextRequest, NextResponse } from "next/server";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyAuthTokenEdge } from "@/lib/edge-auth";

const protectedRoutes = ["/checkin", "/dashboard"];
const adminRoutes = ["/dashboard"];
const employeeRoutes = ["/checkin"];
const guestRoutes = ["/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route),
  );

  const isGuestRoute = guestRoutes.some((route) => pathname.startsWith(route));

  if (!isProtectedRoute && !isGuestRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const payload = token ? await verifyAuthTokenEdge(token) : null;

  if (isGuestRoute) {
    if (!payload) {
      return NextResponse.next();
    }

    if (payload.role === "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.redirect(new URL("/checkin", request.url));
  }

  if (!payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);

    return NextResponse.redirect(loginUrl);
  }

  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route));
  const isEmployeeRoute = employeeRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isAdminRoute && payload.role !== "admin") {
    return NextResponse.redirect(new URL("/checkin", request.url));
  }

  if (isEmployeeRoute && payload.role === "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/checkin/:path*", "/dashboard/:path*"],
};

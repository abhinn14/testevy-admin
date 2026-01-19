import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Redirect unauthenticated users to /login before any page is rendered.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("adminToken")?.value;

  // Allow public assets and the login page.
  const isLogin = pathname.startsWith("/login");
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname === "/favicon.ico" ||
    pathname === "/logo.png";

  // Authenticated users hitting /login go home.
  if (isLogin) {
    if (token) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  // Always allow public assets.
  if (isPublicAsset) return NextResponse.next();

  // Unauthenticated root or any protected path goes to /login.
  if (!token) return NextResponse.redirect(new URL("/login", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api).*)"],
};
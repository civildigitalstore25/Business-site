import { NextResponse, type NextRequest } from "next/server";
import { HRMS_CSRF } from "@/lib/constants/hrms/api";
import { HRMS_NEXT_PARAM, HRMS_ROUTES } from "@/lib/constants/hrms/routes";

/**
 * Optimistic redirect only: visitors with no HRMS session cookie are sent to the sign-in
 * page before any HRMS JavaScript loads. It is not an authorisation check: the API
 * verifies the session and permissions on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === HRMS_ROUTES.login || request.cookies.has(HRMS_CSRF.cookie)) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = HRMS_ROUTES.login;
  url.search = "";
  if (pathname !== HRMS_ROUTES.root) url.searchParams.set(HRMS_NEXT_PARAM, `${pathname}${search}`);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/hrms/:path*"],
};

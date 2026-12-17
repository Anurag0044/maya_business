import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("maya_access_token")?.value;

  const isAuthenticated = Boolean(
    token && token !== "dev_template_session" && token !== "mock_token_for_template"
  );

  if (pathname.startsWith("/workspace") && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete("maya_access_token");
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/workspace", "/workspace/:path*", "/login"],
};

import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  // Supabase can fall back to the project's Site URL. Send that code through
  // the normal PKCE exchange before rendering the homepage or its analytics.
  const code = request.nextUrl.searchParams.get("code");
  if (request.method === "GET" && request.nextUrl.pathname === "/" && code) {
    const callback = new URL("/auth/callback", request.url);
    callback.searchParams.set("code", code);
    callback.searchParams.set("next", "/dashboard");
    return NextResponse.rewrite(callback);
  }

  return updateSupabaseSession(request);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    { source: "/", has: [{ type: "query", key: "code" }] },
  ],
};

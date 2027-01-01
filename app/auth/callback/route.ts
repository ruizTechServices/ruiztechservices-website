import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getSafeNext(next: string | null, origin: string) {
  const fallback = new URL("/", origin);
  if (!next) return fallback;
  try {
    const candidate = new URL(next, origin);
    if (candidate.origin !== origin || candidate.username || candidate.password) {
      return fallback;
    }
    candidate.hash = "";
    return candidate;
  } catch {
    return fallback;
  }
}

function finish(destination: URL) {
  const response = NextResponse.redirect(destination);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function GET(request: NextRequest) {
  const { origin, searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNext(searchParams.get("next"), origin);
  const failed = new URL("/", origin);
  failed.searchParams.set("auth_error", "sign_in_failed");
  failed.searchParams.set(
    "auth_error_description",
    "Sign-in didn't finish. Start again in this browser on this site.",
  );

  if (searchParams.has("error")) return finish(failed);
  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return finish(failed);
  }
  return finish(next);
}

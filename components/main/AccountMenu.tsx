"use client";

import { useState, useEffect, useCallback, type RefObject } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CircleUserRound, LogOut } from "lucide-react";
import { LoginModal } from "@/components/main/LoginModal";
import { signInWithGoogleOAuth, signOut } from "@/lib/auth/oauth";
import { useAuth } from "@/hooks/use-auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AccountMenu({
  onNavigate,
  mobile = false,
  fallbackFocusRef,
}: {
  onNavigate?: () => void;
  mobile?: boolean;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const { user, loading } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const error = searchParams.get("auth_error");
    const errorDescription = searchParams.get("auth_error_description");
    if (loading || mobile) return;
    if (user && error === "forbidden") {
      router.replace("/dashboard");
      return;
    }

    if (error) {
      const message = errorDescription || error;
      setAuthError(message);
      setIsLoginModalOpen(true);

      const url = new URL(window.location.href);
      url.searchParams.delete("auth_error");
      url.searchParams.delete("auth_error_description");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [searchParams, router, user, loading, mobile]);

  const checkAdminRole = useCallback(async (userId: string) => {
    setCheckingRole(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      setIsAdmin(!!data);
    } catch (err) {
      console.error("[Navbar] Error checking admin role:", err);
      setIsAdmin(false);
    } finally {
      setCheckingRole(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    checkAdminRole(user.id);
  }, [user, checkAdminRole]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("[Auth] Sign out error:", error);
    }
  };

  const className = mobile ? "mobile-account" : "desktop-account";
  if (loading)
    return (
      <span className={className + " account-placeholder"} aria-hidden="true" />
    );
  if (user) {
    return (
      <div className={className}>
        <Link href={isAdmin ? "/admin" : "/dashboard"} onClick={onNavigate}>
          <CircleUserRound size={18} aria-hidden="true" />
          {checkingRole ? "Account" : isAdmin ? "Admin" : "Dashboard"}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={17} aria-hidden="true" />
          {mobile && "Sign out"}
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      <LoginModal
        open={isLoginModalOpen}
        onOpenChange={setIsLoginModalOpen}
        onGoogleSignIn={() =>
          signInWithGoogleOAuth(searchParams.get("next") || "/dashboard")
        }
        initialError={authError}
        showTrigger
        fallbackFocusRef={fallbackFocusRef}
      />
    </div>
  );
}

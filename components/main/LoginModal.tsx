// components/main/LoginModal.tsx
"use client";

import { useState, useEffect, useRef, type RefObject } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CircleUserRound } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGoogleSignIn: () => Promise<void>;
  initialError?: string | null;
  showTrigger: boolean;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function LoginModal({
  open,
  onOpenChange,
  onGoogleSignIn,
  initialError,
  showTrigger,
  fallbackFocusRef,
}: LoginModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  useEffect(() => {
    if (!open) {
      setError(null);
      setLoading(false);
    }
  }, [open]);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await onGoogleSignIn();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Sign in failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <div>
          <DialogTrigger asChild>
            <button ref={triggerRef} type="button" className="sign-in">
              <CircleUserRound size={18} aria-hidden="true" /> Sign in
            </button>
          </DialogTrigger>
        </div>
      )}
      <DialogContent
        onCloseAutoFocus={(event) => {
          if (triggerRef.current?.getClientRects().length) return;

          const fallback = fallbackFocusRef?.current;
          if (fallback?.getClientRects().length) {
            event.preventDefault();
            fallback.focus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Welcome back</DialogTitle>
          <DialogDescription>
            Sign in to open your dashboard. You can also request help without an
            account.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-3">
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="button"
            className="cta w-full"
            onClick={handleSignIn}
            disabled={loading}
          >
            {loading ? "Redirecting…" : "Continue with Google"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

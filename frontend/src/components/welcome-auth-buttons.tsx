"use client";

import { Apple } from "lucide-react";
import { useAuth } from "@/lib/auth";

const authButton =
  "flex w-full items-center justify-center gap-2.5 rounded-[2px] px-[18px] py-3 font-mono text-xs font-medium tracking-[1px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// Welcome screen CTAs. Google is the only real provider for the POC (Apple is a
// placeholder); both "create account" and "log in" run the same OAuth flow —
// Better Auth creates the account on first sign-in and reuses it after.
export const WelcomeAuthButtons = () => {
  const { signIn } = useAuth();

  return (
    <div className="flex w-full flex-col gap-3 lg:max-w-[320px]">
      <button
        type="button"
        onClick={signIn}
        className={`${authButton} bg-accent font-semibold text-white hover:bg-[#ff6680] active:bg-[#e03a59]`}
      >
        CREATE ACCOUNT
      </button>
      <button
        type="button"
        onClick={signIn}
        className={`${authButton} border border-border bg-surface-raised text-text-primary hover:bg-surface-hover`}
      >
        LOG IN
      </button>
      <div className="flex items-center gap-3 py-1" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[10px] tracking-[1.5px] text-text-tertiary">
          OR CONTINUE WITH
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={signIn}
          className={`${authButton} border border-border text-text-primary hover:bg-surface-hover`}
        >
          <span aria-hidden className="text-sm font-bold">
            G
          </span>
          GOOGLE
        </button>
        <button
          type="button"
          disabled
          title="Coming soon"
          className={`${authButton} cursor-not-allowed border border-border text-text-tertiary opacity-60`}
        >
          <Apple size={15} aria-hidden />
          APPLE · SOON
        </button>
      </div>
    </div>
  );
};

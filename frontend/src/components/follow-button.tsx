"use client";

import { useState, useTransition } from "react";
import { Check, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { setFollow } from "@/app/actions/social";

export type FollowState = "none" | "pending" | "accepted";

const LABELS: Record<FollowState, string> = {
  none: "FOLLOW",
  pending: "REQUESTED",
  accepted: "FOLLOWING",
};

type FollowButtonProps = {
  userId: string;
  initialState: FollowState;
  /** Demo users auto-accept, so the optimistic state can jump straight to FOLLOWING. */
  autoAccepts?: boolean;
  /** "directory" = bespoke friends-page row button; "profile" = standard Button. */
  variant?: "directory" | "profile";
};

// FOLLOW / REQUESTED / FOLLOWING with optimistic toggling. Guests get the
// sign-in prompt (guard) — rendered on public profiles too.
export const FollowButton = ({
  userId,
  initialState,
  autoAccepts = false,
  variant = "directory",
}: FollowButtonProps) => {
  const [state, setState] = useState<FollowState>(initialState);
  const [, start] = useTransition();
  const { guard } = useAuth();

  const toggle = guard(() => {
    const prev = state;
    const next: FollowState =
      state === "none" ? (autoAccepts ? "accepted" : "pending") : "none";
    setState(next);
    start(async () => {
      const result = await setFollow({ userId, follow: next !== "none" });
      setState(result.ok ? result.state : prev);
    });
  });

  if (variant === "profile") {
    return (
      <Button
        variant={state === "none" ? "primary" : "secondary"}
        onClick={toggle}
        className="flex-1 lg:flex-none"
      >
        {state === "accepted" ? (
          <Check size={13} aria-hidden />
        ) : (
          <UserPlus size={13} aria-hidden />
        )}
        {LABELS[state]}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`rounded-[2px] px-[18px] py-[9px] font-mono text-[11px] font-medium tracking-[1.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        state === "none"
          ? "bg-accent text-white hover:bg-[#ff6680] active:bg-[#e03a59]"
          : "border border-border text-text-secondary hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary"
      }`}
    >
      {LABELS[state]}
    </button>
  );
};

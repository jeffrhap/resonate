"use client";

import { Apple, Bookmark, Play, Radio, Share2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

// Sign-in prompt — design.pen · ACCOUNT MENU & PROMPTS. Shown when a signed-out
// user taps a gated action (Save, Follow, Share, Go Live, …). Reuses Dialog,
// which is already a centered modal on desktop / bottom sheet on mobile.
const VALUE_PROPS = [
  { icon: Play, label: "Play" },
  { icon: Bookmark, label: "Save" },
  { icon: Share2, label: "Share" },
  { icon: Radio, label: "Go Live" },
] as const;

const socialButton =
  "flex w-full items-center justify-center gap-2.5 rounded-[2px] border border-border px-[18px] py-3 font-mono text-xs font-medium tracking-[1px] text-text-primary transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type SignInPromptProps = {
  open: boolean;
  onClose: () => void;
  /** Triggers Google OAuth (offline + youtube.readonly). */
  onSignIn: () => void;
};

export const SignInPrompt = ({ open, onClose, onSignIn }: SignInPromptProps) => (
  <Dialog open={open} onClose={onClose} title="Sign in to continue">
    <div className="flex flex-col gap-5">
      <p className="text-[13.5px] leading-[1.5] text-text-secondary">
        Create a free account to play full sets, build your Crate, and go live with friends.
      </p>

      <ul className="flex items-center justify-between gap-2">
        {VALUE_PROPS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex flex-1 flex-col items-center gap-2">
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent"
            >
              <Icon size={18} />
            </span>
            <span className="font-mono text-[10px] tracking-[0.8px] text-text-tertiary">
              {label}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2.5">
        <ButtonLink href="/welcome" onClick={onClose} className="w-full">
          CREATE ACCOUNT
        </ButtonLink>
        <Button variant="secondary" onClick={onSignIn} className="w-full">
          LOG IN
        </Button>
      </div>

      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[10px] tracking-[1.5px] text-text-tertiary">OR</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={onSignIn} className={socialButton}>
          <span aria-hidden className="text-sm font-bold">
            G
          </span>
          CONTINUE WITH GOOGLE
        </button>
        <button
          type="button"
          disabled
          title="Coming soon"
          className={`${socialButton} cursor-not-allowed text-text-tertiary opacity-60`}
        >
          <Apple size={15} aria-hidden />
          APPLE · COMING SOON
        </button>
      </div>

      <p className="text-center font-mono text-[10px] leading-[1.6] tracking-[0.5px] text-text-tertiary">
        By continuing you agree to our Terms &amp; Privacy Policy.
      </p>
    </div>
  </Dialog>
);

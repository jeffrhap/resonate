"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { GoLiveModal } from "@/components/go-live-modal";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";
import { ProfileMenu } from "@/components/profile-menu";
import { useAuth } from "@/lib/auth";

// The auth-dependent slice of the masthead — design.pen · NAVIGATION CHROME.
// Signed in: Go Live + avatar. Signed out: Log in / Sign up (desktop) or a
// Log in link (mobile). The "6 ON AIR" count and search stay public in the header.
export const HeaderAccount = ({ variant }: { variant: "desktop" | "mobile" }) => {
  const { signedIn, signIn } = useAuth();

  if (variant === "mobile") {
    if (signedIn) return <ProfileMenu size="sm" />;
    return (
      <button
        type="button"
        onClick={signIn}
        className="font-mono text-xs font-medium tracking-[1px] text-accent transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Log in
      </button>
    );
  }

  if (signedIn) {
    return (
      <>
        {LIVE_SESSIONS_ENABLED && <GoLiveModal size="sm" />}
        <ProfileMenu />
      </>
    );
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={signIn}>
        LOG IN
      </Button>
      <ButtonLink href="/welcome" size="sm">
        SIGN UP
      </ButtonLink>
    </>
  );
};

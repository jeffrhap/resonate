"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

// Drop-in for <Button> on public pages: when signed out, any click opens the
// sign-in prompt instead of running the underlying handler. Used for gated
// actions that live on otherwise-public Server Components (Follow, Share, …).
export const GatedButton = ({ onClick, ...props }: React.ComponentProps<typeof Button>) => {
  const { signedIn, promptSignIn } = useAuth();
  return (
    <Button
      {...props}
      onClick={(e) => {
        if (!signedIn) {
          e.preventDefault();
          promptSignIn();
          return;
        }
        onClick?.(e);
      }}
    />
  );
};

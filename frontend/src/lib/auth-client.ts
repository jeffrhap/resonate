"use client";
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth-server";

// Browser auth client. baseURL defaults to the current origin (correct for the
// single Next app). `inferAdditionalFields` is type-only — it teaches the client
// about the app columns on `user` (handle/color/bio/isDemo) so the session is
// fully typed. The `import type` above is erased at build, so the server-only
// auth config is never bundled into the client.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});

export const { signIn, signOut, useSession } = authClient;

/** Kick off Google OAuth (offline + youtube.readonly), returning to home. */
export const signInWithGoogle = () =>
  signIn.social({ provider: "google", callbackURL: "/" });

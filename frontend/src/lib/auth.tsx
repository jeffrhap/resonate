"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { authClient, signInWithGoogle } from "@/lib/auth-client";

// Auth is backed by Better Auth (Google). This client context wraps
// authClient.useSession() so the existing UI (header, gated controls, the
// sign-in prompt) keeps the same `useAuth()` surface it always had — only the
// internals changed from a localStorage mock to a real session.
//
// This drives presentational signed-in/out UI only. Real authorization lives
// server-side in proxy.ts (route gate) and requireUser() (DAL + actions).

export type AuthUser = (typeof authClient.$Infer.Session)["user"];

type AuthContextValue = {
  signedIn: boolean;
  /** Session still loading on first paint — treated as signed-out for UI. */
  pending: boolean;
  user: AuthUser | null;
  /** Start Google OAuth (offline + youtube.readonly). Full-page redirect. */
  signIn: () => void;
  /** Clear the session; the caller navigates afterward. */
  signOut: () => Promise<void>;
  /** Open the "Sign in to continue" prompt (gated action tapped while signed out). */
  promptSignIn: () => void;
  /** Wrap a gated handler: runs it when signed in, otherwise opens the prompt. */
  guard: (fn: () => void) => () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { data, isPending } = authClient.useSession();
  const [promptOpen, setPromptOpen] = useState(false);

  const signedIn = Boolean(data?.user);
  const user = data?.user ?? null;

  const signIn = useCallback(() => {
    void signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await authClient.signOut();
  }, []);

  const promptSignIn = useCallback(() => setPromptOpen(true), []);

  const guard = useCallback(
    (fn: () => void) => () => {
      if (signedIn) fn();
      else setPromptOpen(true);
    },
    [signedIn],
  );

  const value = useMemo(
    () => ({
      signedIn,
      pending: isPending,
      user,
      signIn,
      signOut,
      promptSignIn,
      guard,
    }),
    [signedIn, isPending, user, signIn, signOut, promptSignIn, guard],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SignInPrompt
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        onSignIn={signIn}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

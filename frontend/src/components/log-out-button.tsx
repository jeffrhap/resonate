"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";

// Logs out (clears the client flag) and returns to the public home page.
export const LogOutButton = () => {
  const router = useRouter();
  const { signOut } = useAuth();

  return (
    <button
      type="button"
      onClick={() => {
        signOut();
        router.push("/");
      }}
      className="flex items-center justify-center gap-2.5 rounded-xl border border-error px-[22px] py-[15px] text-sm font-medium text-error transition-colors hover:bg-error-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error"
    >
      <LogOut size={16} aria-hidden />
      Log out
    </button>
  );
};

import type { Metadata } from "next";
import Link from "next/link";
import { AudioLines } from "lucide-react";
import { WelcomeAuthButtons } from "@/components/welcome-auth-buttons";

export const metadata: Metadata = {
  title: "Welcome",
};

export default function WelcomePage() {
  return (
    <div className="flex min-h-dvh flex-col justify-between gap-10 px-6 py-10 lg:items-center lg:justify-center lg:gap-12">
      <div className="flex flex-col gap-6 lg:max-w-[640px] lg:items-center lg:text-center">
        <div className="flex items-center gap-3">
          <span className="flex size-[42px] items-center justify-center rounded-[10px] bg-linear-135 from-accent to-brand-orange text-white">
            <AudioLines size={22} strokeWidth={2.25} aria-hidden />
          </span>
          <span className="flex flex-col gap-px">
            <span className="font-poster text-2xl leading-none tracking-[0.5px]">RESONATE</span>
            <span className="font-mono text-[9px] tracking-[2px] text-text-tertiary">
              PLAYLISTS · LIVESETS · MIXES
            </span>
          </span>
        </div>
        <p className="font-mono text-[11px] font-semibold tracking-[1.5px] text-accent lg:hidden">
          ● WELCOME
        </p>
        <h1 className="text-[34px] leading-[1.1] font-bold lg:font-poster lg:text-[62px] lg:leading-[1.05] lg:font-normal">
          Listen together.
          <br />
          Across every platform.
        </h1>
        <p className="max-w-md text-[15px] leading-[1.5] text-text-secondary lg:mx-auto">
          Share playlists, livesets and mixes from Spotify, SoundCloud and YouTube with the
          friends who actually get your taste.
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-4">
        <WelcomeAuthButtons />
        <Link
          href="/discover"
          className="font-mono text-[11px] tracking-[1px] text-text-tertiary underline-offset-4 transition-colors hover:text-text-secondary hover:underline"
        >
          BROWSE WITHOUT AN ACCOUNT →
        </Link>
      </div>
    </div>
  );
}

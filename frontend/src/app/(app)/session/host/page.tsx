import type { Metadata } from "next";
import { Headphones, Timer } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { SessionActions } from "@/components/session-actions";
import { HostBody } from "./host-body";
import { hostSession } from "@/lib/data";

export const metadata: Metadata = {
  title: "Night Drives — Hosting",
};

const LiveDot = () => (
  <span aria-hidden className="relative flex size-2.5">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
    <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
  </span>
);

export default function SessionHostPage() {
  return (
    <AuthGate
      icon="session"
      title="Sign in to go live"
      description="Broadcast a playlist and listen together with friends."
    >
    <div className="flex flex-col gap-6 px-[18px] py-5 pb-24 lg:px-14 lg:py-[26px] lg:pb-[26px]">
      {/* Desktop status bar */}
      <div className="hidden items-center justify-between rounded-xl border border-border bg-surface-raised px-5 py-3.5 lg:flex">
        <div className="flex items-center gap-5">
          <p className="flex items-center gap-2.5 font-mono text-xs font-bold tracking-[1.5px] text-accent">
            <LiveDot />
            YOU&apos;RE LIVE
          </p>
          <span aria-hidden className="h-5 w-px bg-border" />
          <p className="flex items-center gap-2 font-mono text-xs text-text-secondary">
            <Timer size={14} aria-hidden className="text-text-tertiary" />
            <span className="font-semibold text-text-primary">{hostSession.elapsed}</span>
            <span className="text-[10px] tracking-[1px] text-text-tertiary">ELAPSED</span>
          </p>
          <span aria-hidden className="h-5 w-px bg-border" />
          <p className="flex items-center gap-2 font-mono text-xs text-text-secondary">
            <Headphones size={14} aria-hidden className="text-text-tertiary" />
            <span className="font-semibold text-text-primary">{hostSession.listening}</span>
            <span className="text-[10px] tracking-[1px] text-text-tertiary">LISTENING</span>
          </p>
        </div>
        <SessionActions />
      </div>

      {/* Mobile status row */}
      <div className="flex items-center justify-between lg:hidden">
        <p className="flex items-center gap-2.5 font-mono text-xs font-bold tracking-[1.5px] text-accent">
          <LiveDot />
          YOU&apos;RE LIVE
        </p>
        <p className="flex items-center gap-3 font-mono text-xs text-text-secondary">
          {hostSession.elapsed}
          <span className="flex items-center gap-1.5">
            <Headphones size={13} aria-hidden className="text-text-tertiary" />
            {hostSession.listening}
          </span>
        </p>
      </div>

      <header className="flex flex-col gap-2.5">
        <p className="font-mono text-xs font-semibold tracking-[1.5px] text-accent">
          ● ON AIR — YOUR BROADCAST
        </p>
        <h1 className="flex flex-col font-poster text-[34px] leading-none tracking-[0.5px] lg:flex-row lg:items-end lg:gap-[18px] lg:text-[74px]">
          {hostSession.titleLines[0]}
          <span className="text-accent">{hostSession.titleLines[1]}</span>
        </h1>
        <p className="flex flex-wrap items-center gap-[7px] font-mono text-xs font-medium tracking-[1px]">
          <span className="font-semibold text-text-primary">{hostSession.credit}</span>
          <span className="text-text-tertiary">
            <span className="lg:hidden">· HOSTED BY YOU · 18 QUEUED</span>
            <span className="hidden lg:inline">{hostSession.creditRest}</span>
          </span>
        </p>
      </header>

      <div aria-hidden className="h-px w-full bg-border" />

      <HostBody />

      {/* Mobile pinned end-session bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-bg/95 p-4 backdrop-blur-sm lg:hidden">
        <SessionActions className="w-full" />
      </div>
    </div>
    </AuthGate>
  );
}

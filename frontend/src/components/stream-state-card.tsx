import {
  ArrowUpRight,
  Globe,
  LoaderCircle,
  Radio,
  RotateCw,
  Unplug,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export type StreamState = "ended" | "embed-error" | "region-locked" | "offline";

// Edge-case cards from the ERRORS & EDGE CASES board. The live room renders
// these in place of the stage when ?state= is set.
export const StreamStateCard = ({ state }: { state: StreamState }) => {
  if (state === "offline") {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 rounded-[10px] bg-warning-soft px-4 py-3">
          <LoaderCircle size={18} aria-hidden className="shrink-0 animate-spin text-warning" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-[13px] font-semibold text-warning">Reconnecting…</p>
            <p className="font-mono text-[11px] text-text-secondary">
              Lost connection to the live room — retrying automatically.
            </p>
          </div>
        </div>
        <div className="flex h-[240px] flex-col items-center justify-center gap-3.5 rounded-[14px] bg-surface text-center lg:h-[340px]">
          <span className="flex size-14 items-center justify-center rounded-full bg-surface-hover">
            <WifiOff size={26} aria-hidden className="text-text-secondary" />
          </span>
          <p className="text-base font-semibold text-text-primary">Playback paused</p>
          <p className="max-w-[340px] text-[13px] text-text-secondary">
            You&apos;re offline. We&apos;ll resume the stream when your connection&apos;s back.
          </p>
        </div>
      </div>
    );
  }

  const cards = {
    ended: {
      Icon: Radio,
      iconClass: "text-text-secondary",
      circleClass: "bg-surface-hover",
      title: "This live room has ended",
      body: "Devon Carter wrapped 12 minutes ago. The recording will land in The Crate shortly.",
      metaDot: "bg-text-tertiary",
      metaLeft: "SESSION ENDED · 23:41",
      metaRight: "DEVON CARTER",
      actions: (
        <>
          <ButtonLink href="/crate">VIEW RECORDING</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            BACK TO HOME
          </ButtonLink>
        </>
      ),
    },
    "embed-error": {
      Icon: Unplug,
      iconClass: "text-error",
      circleClass: "bg-error-soft",
      title: "This set couldn't load",
      body: "The track was removed or embedding is turned off for this SoundCloud upload.",
      metaDot: "bg-error",
      metaLeft: "EMBED ERROR · 410",
      metaRight: "MIDNIGHT FREQUENCIES",
      actions: (
        <>
          <ButtonLink href="/session">
            <RotateCw size={13} aria-hidden />
            RETRY
          </ButtonLink>
          <Link
            href="/session"
            className="flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[1px] text-soundcloud transition-opacity hover:opacity-80"
          >
            OPEN IN SOUNDCLOUD
            <ArrowUpRight size={14} aria-hidden />
          </Link>
        </>
      ),
    },
    "region-locked": {
      Icon: Globe,
      iconClass: "text-warning",
      circleClass: "bg-warning-soft",
      title: "Not available in your region",
      body: "The rights holder hasn't licensed this stream in your country yet.",
      metaDot: "bg-warning",
      metaLeft: "GEO-RESTRICTED · 451",
      metaRight: "GLASS HOURS",
      actions: (
        <>
          <ButtonLink href="/discover">EXPLORE SIMILAR</ButtonLink>
          <ButtonLink href="/session" variant="secondary">
            DISMISS
          </ButtonLink>
        </>
      ),
    },
  }[state];

  return (
    <div className="overflow-hidden rounded-[14px] border border-border">
      <div className="flex h-[248px] flex-col items-center justify-center gap-3.5 bg-surface-raised px-6 text-center">
        <span
          className={`flex size-14 items-center justify-center rounded-full ${cards.circleClass}`}
        >
          <cards.Icon size={26} aria-hidden className={cards.iconClass} />
        </span>
        <p className="text-[17px] font-semibold text-text-primary">{cards.title}</p>
        <p className="max-w-[420px] font-mono text-xs leading-[1.5] text-text-secondary">
          {cards.body}
        </p>
        <div className="flex items-center gap-4 pt-1.5">{cards.actions}</div>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-3">
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
          <span aria-hidden className={`size-1.5 rounded-full ${cards.metaDot}`} />
          {cards.metaLeft}
        </p>
        <p className="font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
          {cards.metaRight}
        </p>
      </div>
    </div>
  );
};

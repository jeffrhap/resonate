import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { StreamStateCard, type StreamState } from "@/components/stream-state-card";
import {
  chatMessages,
  listenerStack,
  platformTextClass,
  session,
  tracklist,
  waveformPlayed,
  waveformUpcoming,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Midnight Frequencies — Live Room",
};

const reactions = ["🔥 482", "❤️ 1.2K", "🎧 96"];

const Waveform = () => (
  <div aria-hidden className="flex h-[46px] items-center gap-0.5 overflow-hidden">
    {waveformPlayed.map((height, i) => (
      <span key={`p${i}`} className="w-[3px] shrink-0 bg-accent" style={{ height }} />
    ))}
    {waveformUpcoming.map((height, i) => (
      <span key={`u${i}`} className="w-[3px] shrink-0 bg-border" style={{ height }} />
    ))}
  </div>
);

const Stage = ({ state }: { state?: Exclude<StreamState, "ended"> }) => (
  <section aria-label="Now playing" className="flex min-w-0 flex-1 flex-col gap-[22px]">
    {state ? (
      <StreamStateCard state={state} />
    ) : (
      <>
        <figure className="relative h-[240px] overflow-hidden lg:h-[340px]">
          <Image
            src={session.cover}
            alt="Midnight Frequencies cover art"
            fill
            preload
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
          <figcaption className="absolute bottom-[18px] left-[18px] -rotate-[7deg] rounded-[1px] bg-soundcloud px-[11px] py-[7px] font-mono text-[10px] font-bold tracking-[1px] text-bg">
            {session.stamp}
          </figcaption>
        </figure>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-semibold tracking-[1.5px] text-accent">
              NOW PLAYING
            </p>
            <p className="font-mono text-xs font-medium tracking-[0.5px] text-text-secondary">
              {session.nowPlaying.elapsed} / {session.nowPlaying.total}
            </p>
          </div>
          <p className="text-[19px] font-bold">{session.nowPlaying.track}</p>
          <Waveform />
        </div>
      </>
    )}

    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="flex items-center gap-2 rounded-full bg-accent px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-[1px] text-white lg:hidden">
        <span aria-hidden className="size-1.5 rounded-full bg-white" />
        LISTENING
      </p>
      <ul className="flex items-center gap-2.5">
        {reactions.map((reaction) => (
          <li key={reaction}>
            <button
              type="button"
              className="rounded-[2px] border border-border bg-surface-raised px-[13px] py-[9px] font-mono text-xs text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {reaction}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <ul aria-hidden className="flex">
          {listenerStack.map((listener, i) => (
            <li
              key={listener.initial}
              className={`flex size-[30px] items-center justify-center rounded-full border-2 border-bg text-[11px] font-bold text-white ${
                i > 0 ? "-ml-2.5" : ""
              }`}
              style={{ backgroundColor: listener.color }}
            >
              {listener.initial}
            </li>
          ))}
        </ul>
        <p className="font-mono text-xs font-medium tracking-[0.5px] text-text-secondary">
          {session.listeners}
        </p>
      </div>
    </div>
  </section>
);

const Tracklist = () => (
  <section aria-labelledby="tracklist-heading">
    <div className="flex items-end justify-between pb-3">
      <h2 id="tracklist-heading" className="font-poster text-[23px] tracking-[0.5px]">
        TRACKLIST
      </h2>
      <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
        24 TRACKS
      </p>
    </div>
    <ol className="divide-y divide-border border-y border-border">
      {tracklist.map((track) => (
        <li
          key={track.title}
          aria-current={track.current ? "true" : undefined}
          className={`flex items-center gap-[13px] py-3 ${
            track.current ? "bg-accent-soft px-2.5" : ""
          }`}
        >
          <span
            className={`font-mono text-xs font-semibold tracking-[0.5px] ${
              track.current ? "text-accent" : "text-text-tertiary"
            }`}
          >
            {track.position}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p
              className={`text-[13.5px] ${
                track.current ? "font-bold text-accent" : "font-semibold text-text-tertiary"
              }`}
            >
              {track.title}
            </p>
            <p className="font-mono text-[10.5px] font-medium tracking-[0.5px] text-text-tertiary">
              {track.artist}
            </p>
          </div>
          <p
            className={`font-mono text-[11px] font-medium ${
              track.current ? "text-accent" : "text-text-tertiary"
            }`}
          >
            {track.duration}
          </p>
        </li>
      ))}
    </ol>
  </section>
);

const TheFloor = () => (
  <section aria-labelledby="floor-heading" className="flex min-h-0 flex-1 flex-col">
    <div className="flex items-end justify-between pb-3">
      <h2 id="floor-heading" className="font-poster text-[23px] tracking-[0.5px]">
        THE FLOOR
      </h2>
      <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[1px] text-accent">
        <span aria-hidden className="size-[7px] rounded-full bg-accent" />
        LIVE CHAT
      </p>
    </div>
    <ul className="flex flex-1 flex-col gap-4 border-t border-border py-4">
      {chatMessages.map((msg) => (
        <li key={msg.name} className="flex gap-[11px]">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: msg.color }}
          >
            {msg.initial}
          </span>
          <div className="flex min-w-0 flex-col gap-[3px]">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.8px] text-text-tertiary">
              {msg.name}
            </p>
            <p className="text-[13.5px] leading-[1.35] text-text-secondary">
              {msg.message}
            </p>
          </div>
        </li>
      ))}
    </ul>
    <form className="flex items-center justify-between gap-3 rounded-[2px] border border-border bg-surface py-[11px] pr-3 pl-4 transition-colors focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-soft">
      <label htmlFor="chat-input" className="sr-only">
        Send a message
      </label>
      <input
        id="chat-input"
        type="text"
        placeholder="SAY SOMETHING…"
        className="min-w-0 flex-1 bg-transparent font-mono text-[11px] font-medium tracking-[0.8px] text-text-primary outline-none placeholder:text-text-tertiary"
      />
      <button
        type="submit"
        aria-label="Send message"
        className="flex size-[30px] shrink-0 items-center justify-center rounded-[2px] bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ArrowUp size={14} />
      </button>
    </form>
  </section>
);

const STREAM_STATES: StreamState[] = ["ended", "embed-error", "region-locked", "offline"];

export default async function SessionPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state: rawState } = await searchParams;
  const state = STREAM_STATES.find((s) => s === rawState);

  return (
    <AuthGate
      blur
      icon="session"
      title="Sign in to tune in"
      description="Join the room to listen together in real time and chat on The Floor."
    >
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-2.5">
        <p className="font-mono text-xs font-semibold tracking-[1.5px] text-accent">
          {session.kicker}
        </p>
        <h1 className="flex flex-col font-poster text-[44px] leading-none tracking-[0.5px] lg:flex-row lg:items-end lg:gap-[18px] lg:text-[74px]">
          {session.titleLines[0]}
          <span className="text-accent">{session.titleLines[1]}</span>
        </h1>
        <p className="flex flex-wrap items-center gap-[7px] font-mono text-xs font-medium tracking-[1px]">
          <span className={`font-semibold ${platformTextClass[session.platform]}`}>
            {session.platformTag}
          </span>
          <span className="text-text-tertiary">{session.host}</span>
        </p>
      </header>

      <div aria-hidden className="h-px w-full bg-border" />

      {state === "ended" ? (
        <div className="mx-auto w-full max-w-[720px] py-6">
          <StreamStateCard state="ended" />
        </div>
      ) : (
        <div className="flex flex-col gap-7 lg:flex-row lg:gap-11">
          <Stage state={state} />
          <div className="flex shrink-0 flex-col gap-[26px] lg:w-[430px]">
            <Tracklist />
            <TheFloor />
          </div>
        </div>
      )}
    </div>
    </AuthGate>
  );
}

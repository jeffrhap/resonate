"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUp,
  EllipsisVertical,
  GripVertical,
  Pause,
  Play,
  Shield,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import {
  hostChat,
  hostListeners,
  hostQueue,
  hostSession,
  platformBgClass,
  platformLabel,
  platformTextClass,
  waveformPlayed,
  waveformUpcoming,
} from "@/lib/data";

const mobileTabs = ["QUEUE", "LISTENERS", "CHAT"] as const;
type MobileTab = (typeof mobileTabs)[number];

const transportButton =
  "flex items-center justify-center rounded-full border border-border bg-surface-raised text-text-primary transition-colors hover:bg-surface-hover active:border-text-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const NowPlaying = () => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center justify-between gap-3">
      <p className="font-mono text-[11px] font-semibold tracking-[1.5px] text-accent">
        NOW PLAYING
      </p>
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-[0.8px]">
          <span
            aria-hidden
            className={`size-1.5 rounded-full ${platformBgClass[hostSession.nowPlaying.platform]}`}
          />
          <span className={platformTextClass[hostSession.nowPlaying.platform]}>
            {platformLabel[hostSession.nowPlaying.platform]}
          </span>
        </span>
        <p className="font-mono text-xs font-medium tracking-[0.5px] text-text-secondary">
          {hostSession.nowPlaying.elapsed} / {hostSession.nowPlaying.total}
        </p>
      </div>
    </div>
    <p className="text-[19px] font-bold">{hostSession.nowPlaying.track}</p>
    <div aria-hidden className="flex h-[34px] items-center gap-0.5 overflow-hidden lg:h-[46px]">
      {waveformPlayed.map((height, i) => (
        <span key={`p${i}`} className="w-[3px] shrink-0 bg-accent" style={{ height }} />
      ))}
      {waveformUpcoming.map((height, i) => (
        <span key={`u${i}`} className="w-[3px] shrink-0 bg-border" style={{ height }} />
      ))}
    </div>
  </div>
);

const Transport = () => {
  const [playing, setPlaying] = useState(true);
  const [friendsCanAdd, setFriendsCanAdd] = useState(true);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex items-center gap-3">
        <p className="hidden font-mono text-[10px] tracking-[1.5px] text-text-tertiary lg:block">
          HOST CONTROLS
        </p>
        <button type="button" aria-label="Previous track" className={`${transportButton} size-10 lg:size-11`}>
          <SkipBack size={16} aria-hidden fill="currentColor" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying((v) => !v)}
          className="flex size-[50px] items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:size-14"
        >
          {playing ? (
            <Pause size={20} aria-hidden fill="currentColor" />
          ) : (
            <Play size={20} aria-hidden fill="currentColor" />
          )}
        </button>
        <button type="button" aria-label="Next track" className={`${transportButton} size-10 lg:size-11`}>
          <SkipForward size={16} aria-hidden fill="currentColor" />
        </button>
      </div>
      <div className="flex items-center gap-3">
        <p className="flex flex-col items-end font-mono text-[9.5px] tracking-[1px] text-text-tertiary">
          <span className="lg:hidden">FRIENDS ADD</span>
          <span className="hidden lg:block">FRIENDS CAN ADD</span>
          <span className={friendsCanAdd ? "font-semibold text-success" : ""}>
            {friendsCanAdd ? "ON" : "OFF"}
          </span>
        </p>
        <Toggle
          checked={friendsCanAdd}
          onChange={setFriendsCanAdd}
          label="Friends can add to the queue"
          tone="success"
        />
      </div>
    </div>
  );
};

const Queue = ({
  tracks,
  onSkip,
}: {
  tracks: typeof hostQueue;
  onSkip: (title: string) => void;
}) => (
  <section aria-labelledby="queue-heading">
    <div className="flex items-end justify-between pb-3">
      <p className="flex items-baseline gap-2.5">
        <span id="queue-heading" className="font-poster text-[23px] tracking-[0.5px]">
          QUEUE
        </span>
        <span className="font-mono text-[10px] tracking-[1px] text-text-tertiary">
          DRAG TO REORDER
        </span>
      </p>
      <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
        UP NEXT · {tracks.length} OF 18
      </p>
    </div>
    <ol className="divide-y divide-border border-y border-border">
      {tracks.map((track) => (
        <li key={track.title} className="flex items-center gap-3 py-3">
          <span aria-hidden className="cursor-grab text-text-tertiary">
            <GripVertical size={16} />
          </span>
          <span
            aria-hidden
            className={`size-2 shrink-0 rounded-full ${platformBgClass[track.platform]}`}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-sm font-semibold">{track.title}</p>
            <p className="font-mono text-[10.5px] tracking-[0.5px] text-text-tertiary">
              {track.artist} · ADDED BY {track.addedBy}
            </p>
          </div>
          <p className="font-mono text-[11px] text-text-tertiary">{track.duration}</p>
          <button
            type="button"
            aria-label={`Skip ${track.title}`}
            onClick={() => onSkip(track.title)}
            className="flex size-[30px] shrink-0 items-center justify-center rounded-[7px] border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <SkipForward size={14} aria-hidden />
          </button>
        </li>
      ))}
    </ol>
  </section>
);

const Listeners = () => (
  <section aria-labelledby="listeners-heading">
    <div className="flex items-end justify-between pb-3">
      <h2 id="listeners-heading" className="font-poster text-[23px] tracking-[0.5px]">
        LISTENERS
      </h2>
      <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[1px] text-accent">
        <span aria-hidden className="size-[7px] rounded-full bg-accent" />
        {hostSession.listenersLabel}
      </p>
    </div>
    <ul className="grid grid-cols-6 gap-2.5 border-t border-border pt-4">
      {hostListeners.map(({ initial, color }, i) => (
        <li
          key={`${initial}${i}`}
          aria-hidden
          className="flex aspect-square items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {initial}
        </li>
      ))}
      <li className="flex aspect-square items-center justify-center rounded-full border border-border bg-surface font-mono text-[11px] font-semibold text-text-secondary">
        +7
      </li>
    </ul>
  </section>
);

const Floor = () => (
  <section aria-labelledby="host-floor-heading" className="flex min-h-0 flex-1 flex-col">
    <div className="flex items-end justify-between pb-3">
      <h2 id="host-floor-heading" className="font-poster text-[23px] tracking-[0.5px]">
        THE FLOOR
      </h2>
      <div className="flex items-center gap-3.5">
        <p className="flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[1px] text-text-tertiary">
          <Shield size={12} aria-hidden />
          MODERATING
        </p>
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[1px] text-accent">
          <span aria-hidden className="size-[7px] rounded-full bg-accent" />
          LIVE CHAT
        </p>
      </div>
    </div>
    <ul className="flex flex-1 flex-col gap-4 border-t border-border py-4">
      {hostChat.map((msg) => (
        <li key={msg.name} className="flex gap-[11px]">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: msg.color }}
          >
            {msg.initial}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.8px] text-text-tertiary">
              {msg.name}
            </p>
            <p className="text-[13.5px] leading-[1.35] text-text-secondary">{msg.message}</p>
          </div>
          <button
            type="button"
            aria-label={`Moderate message from ${msg.name}`}
            className="shrink-0 text-text-tertiary transition-colors hover:text-text-primary"
          >
            <EllipsisVertical size={15} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
    <form className="flex items-center justify-between gap-3 rounded-[2px] border border-border bg-surface py-[11px] pr-3 pl-4 transition-colors focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-soft">
      <label htmlFor="host-chat-input" className="sr-only">
        Message the floor
      </label>
      <input
        id="host-chat-input"
        type="text"
        placeholder="MESSAGE THE FLOOR…"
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

export const HostBody = () => {
  const [tab, setTab] = useState<MobileTab>("QUEUE");
  const [queue, setQueue] = useState(hostQueue);

  const skip = (title: string) => setQueue((prev) => prev.filter((t) => t.title !== title));

  return (
    <>
      {/* Desktop two-column layout */}
      <div className="hidden gap-11 lg:flex">
        <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
          <figure className="relative h-[300px] overflow-hidden">
            <Image
              src={hostSession.cover}
              alt="Night Drives cover art"
              fill
              sizes="60vw"
              className="object-cover"
            />
            <figcaption className="absolute bottom-[18px] left-[18px] -rotate-[7deg] rounded-[1px] bg-spotify px-[11px] py-[7px] font-mono text-[10px] font-bold tracking-[1px] text-bg">
              {hostSession.stamp}
            </figcaption>
          </figure>
          <NowPlaying />
          <Transport />
          <Queue tracks={queue} onSkip={skip} />
        </div>
        <div className="flex w-[420px] shrink-0 flex-col gap-[26px]">
          <Listeners />
          <Floor />
        </div>
      </div>

      {/* Mobile: now playing + transport + tabbed panels */}
      <div className="flex flex-col gap-5 lg:hidden">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
          <NowPlaying />
        </div>
        <Transport />
        <div
          role="tablist"
          aria-label="Session panels"
          className="flex gap-1 rounded-lg border border-border bg-surface p-[3px]"
        >
          {mobileTabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-md px-3 py-2 font-mono text-[10.5px] tracking-[0.8px] transition-colors ${
                tab === t
                  ? "bg-surface-raised font-semibold text-accent"
                  : "font-medium text-text-secondary hover:text-text-primary"
              }`}
            >
              {t === "QUEUE" ? `QUEUE · ${queue.length}` : t}
            </button>
          ))}
        </div>
        {tab === "QUEUE" && <Queue tracks={queue} onSkip={skip} />}
        {tab === "LISTENERS" && <Listeners />}
        {tab === "CHAT" && <Floor />}
      </div>
    </>
  );
};

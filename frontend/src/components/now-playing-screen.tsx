"use client";

import { useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Heart,
  ListMusic,
  Pause,
  Play,
  Plus,
  Radio,
  Repeat,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { platformBgClass, platformLabel } from "@/lib/data";
import { formatTime, usePlayback, type PlayableTrack } from "@/lib/playback";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";
import { SeekBar, useSeekBar } from "@/components/seek-bar";

const ghostIcon =
  "flex items-center justify-center text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const transportIcon =
  "flex items-center justify-center text-text-primary transition-colors hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-45 disabled:hover:text-text-primary";

// Deterministic waveform — accent up to the playhead, muted past it (the design
// shows a played/upcoming split). No Math.random so it's stable across renders.
const BAR_HEIGHTS = Array.from({ length: 56 }, (_, i) =>
  14 + Math.round(24 * Math.abs(Math.sin(i * 0.7 + 1))),
);

// The waveform stays the visual; an invisible range input stretched over it
// provides the seeking (pointer + keyboard). `pct` tracks the in-flight scrub,
// so the bars follow the pointer before the seek commits.
const WaveformSeeker = () => {
  const { pct, inputProps } = useSeekBar();
  return (
    <div className="relative flex h-11 items-center gap-[3px] rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent">
      {BAR_HEIGHTS.map((h, i) => (
        <span
          key={i}
          className={`w-1 rounded-sm ${(i / BAR_HEIGHTS.length) * 100 <= pct ? "bg-accent" : "bg-surface-hover"}`}
          style={{ height: h }}
        />
      ))}
      <input
        {...inputProps}
        className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
    </div>
  );
};

const coverStyle = (url: string) => ({
  backgroundImage: `url(${url})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

const UpNextRow = ({ track, thumb }: { track: PlayableTrack; thumb: number }) => (
  <div className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-hover">
    <div
      className="shrink-0 rounded-md bg-surface-hover"
      style={{ ...coverStyle(track.artworkUrl), width: thumb, height: thumb }}
    />
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="truncate text-[13px] font-medium text-text-primary">{track.title}</p>
      <div className="flex items-center gap-1.5">
        <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${platformBgClass[track.platform]}`} />
        <span className="truncate font-mono text-[10px] tracking-[0.5px] text-text-secondary">
          {track.artist}
        </span>
      </div>
    </div>
    <span className="shrink-0 font-mono text-[10.5px] text-text-tertiary">{track.duration}</span>
  </div>
);

export const NowPlayingScreen = () => {
  const {
    current,
    upNext,
    playing,
    index,
    position,
    duration,
    expanded,
    toggle,
    next,
    prev,
    setExpanded,
  } = usePlayback();
  const { guard } = useAuth();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setExpanded]);

  if (!expanded || !current) return null;

  const collapse = () => setExpanded(false);

  return (
    <div className="fixed inset-0 z-[60] bg-bg">
      {/* Desktop — NOW PLAYING — Desktop (m2DNU) */}
      <div className="hidden h-full lg:flex">
        <div className="flex flex-1 flex-col">
          <div className="flex items-center justify-between px-7 py-[22px]">
            <div className="w-[220px]">
              <button type="button" aria-label="Collapse player" onClick={collapse} className={ghostIcon}>
                <ChevronDown size={20} aria-hidden />
              </button>
            </div>
            <p className="font-mono text-[10.5px] uppercase tracking-[1.5px] text-text-tertiary">
              {/* Queue items don't carry their source playlist yet — keep this
                  neutral until PlayableTrack grows a source field. */}
              Now playing
            </p>
            <div className="flex w-[220px] justify-end">
              <button type="button" aria-label="More actions" className={ghostIcon}>
                <Ellipsis size={18} aria-hidden />
              </button>
            </div>
          </div>

          {/* m-auto centers the stack when there's room and scrolls it when the
              viewport is shorter than the design's 900px, so transport stays reachable. */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-16 py-6">
           <div className="m-auto flex flex-col items-center gap-7">
            <div
              className="size-[360px] rounded-2xl border border-border bg-surface-hover"
              style={coverStyle(current.artworkUrl)}
            />
            <div className="flex flex-col items-center gap-2.5">
              <h1 className="text-center font-poster text-[46px] uppercase leading-none tracking-[0.5px] text-text-primary">
                {current.title}
              </h1>
              <p className="text-base text-text-secondary">{current.artist}</p>
              <div className="flex items-center gap-2">
                <span aria-hidden className={`size-2 rounded-full ${platformBgClass[current.platform]}`} />
                <span className="font-mono text-[11px] uppercase tracking-[1px] text-text-secondary">
                  {platformLabel[current.platform]}
                </span>
              </div>
              <p className="font-mono text-[10.5px] tracking-[0.3px] text-text-tertiary">
                Playing from {platformLabel[current.platform]}
              </p>
            </div>

            <div className="flex items-center gap-3.5">
              <span className="font-mono text-xs tabular-nums text-text-secondary">
                {formatTime(position)}
              </span>
              <WaveformSeeker />
              <span className="font-mono text-xs tabular-nums text-text-tertiary">
                {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-[30px]">
              <button type="button" aria-label="Shuffle" className={ghostIcon}>
                <Shuffle size={20} aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Previous track"
                disabled={index === 0}
                onClick={prev}
                className={transportIcon}
              >
                <SkipBack size={26} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={toggle}
                className="flex size-[76px] items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {playing ? (
                  <Pause size={30} fill="currentColor" aria-hidden />
                ) : (
                  <Play size={30} fill="currentColor" aria-hidden />
                )}
              </button>
              <button type="button" aria-label="Next track" onClick={next} className={transportIcon}>
                <SkipForward size={26} aria-hidden />
              </button>
              <button type="button" aria-label="Repeat" className={ghostIcon}>
                <Repeat size={20} aria-hidden />
              </button>
            </div>

            <div className="flex items-center gap-9">
              <button type="button" aria-label="Like" onClick={guard(() => {})} className="flex items-center justify-center text-accent">
                <Heart size={19} fill="currentColor" aria-hidden />
              </button>
              <button type="button" aria-label="Add to crate" onClick={guard(() => {})} className={ghostIcon}>
                <Plus size={19} aria-hidden />
              </button>
              <button type="button" aria-label="Share" onClick={guard(() => {})} className={ghostIcon}>
                <Share2 size={19} aria-hidden />
              </button>
              <button type="button" aria-label="Queue" className={ghostIcon}>
                <ListMusic size={19} aria-hidden />
              </button>
            </div>
           </div>
          </div>
        </div>

        <aside className="flex w-[340px] flex-col gap-[18px] border-l border-border bg-surface px-[22px] py-[26px]">
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[2px] text-text-primary">
              Up Next
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[1px] text-text-tertiary">
              Your queue
            </p>
          </div>
          <div className="flex flex-col gap-1 overflow-y-auto">
            {upNext.length > 0 ? (
              upNext.map((track) => <UpNextRow key={track.url} track={track} thumb={42} />)
            ) : (
              <p className="px-2 py-4 font-mono text-[11px] text-text-tertiary">End of queue.</p>
            )}
          </div>
          <div className="flex-1" />
          {LIVE_SESSIONS_ENABLED && (
            <div className="flex items-center gap-3 rounded-[10px] border border-border p-3.5">
              <Radio size={16} className="shrink-0 text-accent" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[1px] text-text-secondary">
                  Invite friends · start a room
                </p>
                <p className="text-[11px] text-text-tertiary">
                  Listen to this set together, live
                </p>
              </div>
              <ChevronRight size={14} className="shrink-0 text-text-tertiary" aria-hidden />
            </div>
          )}
        </aside>
      </div>

      {/* Mobile — NOW PLAYING · Mobile (D53pj) */}
      <div className="flex h-full flex-col lg:hidden">
        <div className="flex items-center justify-between px-[18px] py-4">
          <button type="button" aria-label="Collapse player" onClick={collapse} className={ghostIcon}>
            <ChevronDown size={22} aria-hidden />
          </button>
          <p className="font-mono text-[10px] uppercase tracking-[1.5px] text-text-tertiary">
            Now playing
          </p>
          <button type="button" aria-label="More actions" className={ghostIcon}>
            <Ellipsis size={18} aria-hidden />
          </button>
        </div>

        <div className="px-6 pt-1.5">
          <div
            className="h-[300px] w-full rounded-2xl border border-border bg-surface-hover"
            style={coverStyle(current.artworkUrl)}
          />
        </div>

        <div className="flex flex-col gap-1.5 px-6 pt-[18px]">
          <div className="flex items-center justify-between gap-3">
            <h1 className="min-w-0 font-poster text-[26px] uppercase leading-tight tracking-[0.5px] text-text-primary">
              {current.title}
            </h1>
            <Heart size={20} fill="currentColor" className="shrink-0 text-accent" aria-hidden />
          </div>
          <p className="text-sm text-text-secondary">{current.artist}</p>
          <div className="flex items-center gap-1.5">
            <span aria-hidden className={`size-[7px] rounded-full ${platformBgClass[current.platform]}`} />
            <span className="font-mono text-[10px] uppercase tracking-[1px] text-text-secondary">
              {platformLabel[current.platform]}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 px-6 pt-[18px]">
          <SeekBar className="w-full" />
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="tabular-nums text-text-secondary">{formatTime(position)}</span>
            <span className="tabular-nums text-text-tertiary">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-8 pt-3">
          <button type="button" aria-label="Shuffle" className={ghostIcon}>
            <Shuffle size={20} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Previous track"
            disabled={index === 0}
            onClick={prev}
            className={transportIcon}
          >
            <SkipBack size={28} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={toggle}
            className="flex size-16 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {playing ? (
              <Pause size={26} fill="currentColor" aria-hidden />
            ) : (
              <Play size={26} fill="currentColor" aria-hidden />
            )}
          </button>
          <button type="button" aria-label="Next track" onClick={next} className={transportIcon}>
            <SkipForward size={28} aria-hidden />
          </button>
          <button type="button" aria-label="Repeat" className={ghostIcon}>
            <Repeat size={20} aria-hidden />
          </button>
        </div>

        <div className="flex items-center justify-between px-14 pt-4">
          <button type="button" aria-label="Add to crate" onClick={guard(() => {})} className={ghostIcon}>
            <Plus size={19} aria-hidden />
          </button>
          <button type="button" aria-label="Share" onClick={guard(() => {})} className={ghostIcon}>
            <Share2 size={19} aria-hidden />
          </button>
          <button type="button" aria-label="Start a room" onClick={guard(() => {})} className={ghostIcon}>
            <Radio size={19} aria-hidden />
          </button>
          <button type="button" aria-label="Queue" className={ghostIcon}>
            <ListMusic size={19} aria-hidden />
          </button>
        </div>

        <div className="mt-5 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-[18px] pb-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[1.5px] text-text-primary">
              Up Next
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[1px] text-text-tertiary">
              View queue
            </p>
          </div>
          {upNext.length > 0 ? (
            upNext.map((track) => (
              <div key={track.url} className="rounded-[10px] bg-surface">
                <UpNextRow track={track} thumb={38} />
              </div>
            ))
          ) : (
            <p className="px-2 py-3 font-mono text-[11px] text-text-tertiary">End of queue.</p>
          )}
        </div>
      </div>
    </div>
  );
};

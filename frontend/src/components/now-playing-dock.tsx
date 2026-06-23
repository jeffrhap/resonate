"use client";

import {
  ListMusic,
  Lock,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { platformBgClass, platformLabel } from "@/lib/data";
import { formatTime, usePlayback } from "@/lib/playback";
import { SeekBar } from "@/components/seek-bar";
import { SoundCloudPlayer } from "@/components/players/soundcloud-player";
import { YouTubePlayer, youtubeVideoId } from "@/components/players/youtube-player";

// Decorative controls the design shows but that have no backing logic yet
// (shuffle/repeat/queue), matching the rest of the app's not-yet-wired affordances.
const ghostIcon =
  "flex items-center justify-center text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const transportIcon =
  "flex items-center justify-center text-text-primary transition-colors hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-45 disabled:hover:text-text-primary";

export const NowPlayingDock = () => {
  const {
    current,
    playing,
    toggle,
    next,
    prev,
    setPlaying,
    setProgress,
    seekRequest,
    index,
    position,
    duration,
    muted,
    toggleMute,
    setExpanded,
  } = usePlayback();
  const { signedIn, promptSignIn } = useAuth();

  if (!current) return null;

  const pct = duration > 0 ? (position / duration) * 100 : 0;

  const player =
    current.platform === "youtube" ? (
      <YouTubePlayer
        videoId={youtubeVideoId(current.url)}
        playing={playing}
        muted={muted}
        seekRequest={seekRequest}
        onPlayingChange={setPlaying}
        onEnded={next}
        onError={next}
        onProgress={setProgress}
      />
    ) : (
      <SoundCloudPlayer
        url={current.url}
        playing={playing}
        muted={muted}
        seekRequest={seekRequest}
        onPlayingChange={setPlaying}
        onEnded={next}
        onError={next}
        onProgress={setProgress}
      />
    );

  return (
    <section
      aria-label="Now playing"
      className="fixed inset-x-0 bottom-[78px] z-40 flex flex-col border-t border-border bg-surface-raised lg:bottom-0 lg:flex-row lg:items-center lg:justify-between lg:bg-surface lg:px-6 lg:py-3.5"
    >
      {/* Mobile progress line, pinned to the top edge (P-MiniPlayer) */}
      <div className="h-0.5 w-full bg-surface-hover lg:hidden">
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>

      {/* Track — left section on desktop, the whole row on mobile */}
      <div className="flex items-center gap-2.5 px-3 py-2 lg:w-[360px] lg:gap-3.5 lg:p-0">
        <div className="size-[38px] shrink-0 overflow-hidden rounded-md bg-surface-hover lg:size-[52px] lg:rounded-lg">
          {player}
        </div>
        <div
          role="button"
          tabIndex={0}
          aria-label="Open full player"
          onClick={() => setExpanded(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setExpanded(true);
            }
          }}
          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:flex-none lg:gap-1"
        >
          <p className="truncate text-[13px] font-semibold text-text-primary lg:text-sm">
            {current.title}
          </p>
          <div className="flex items-center gap-1.5 lg:gap-2">
            <span className="truncate font-mono text-[10px] text-text-secondary lg:text-[11px] lg:tracking-[0.5px]">
              {current.artist}
            </span>
            <span
              aria-hidden
              className={`size-1.5 shrink-0 rounded-full lg:size-[7px] ${platformBgClass[current.platform]}`}
            />
            <span className="hidden font-mono text-[9.5px] uppercase tracking-[1px] text-text-tertiary lg:inline">
              {platformLabel[current.platform]}
            </span>
          </div>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-4 lg:hidden">
          {!signedIn && (
            <button
              type="button"
              aria-label="Save — sign in"
              onClick={promptSignIn}
              className="flex items-center justify-center text-accent transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Lock size={18} aria-hidden />
            </button>
          )}
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={toggle}
            className={transportIcon}
          >
            {playing ? (
              <Pause size={22} fill="currentColor" aria-hidden />
            ) : (
              <Play size={22} fill="currentColor" aria-hidden />
            )}
          </button>
          <button type="button" aria-label="Next track" onClick={next} className={ghostIcon}>
            <SkipForward size={20} aria-hidden />
          </button>
        </div>
      </div>

      {/* Transport — desktop center (P-PlayerBar) */}
      <div className="hidden flex-col items-center gap-2.5 lg:flex">
        <div className="flex items-center gap-[22px]">
          <button type="button" aria-label="Shuffle" className={ghostIcon}>
            <Shuffle size={16} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Previous track"
            disabled={index === 0}
            onClick={prev}
            className={transportIcon}
          >
            <SkipBack size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={toggle}
            className="flex size-11 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {playing ? (
              <Pause size={19} fill="currentColor" aria-hidden />
            ) : (
              <Play size={19} fill="currentColor" aria-hidden />
            )}
          </button>
          <button type="button" aria-label="Next track" onClick={next} className={transportIcon}>
            <SkipForward size={18} aria-hidden />
          </button>
          <button type="button" aria-label="Repeat" className={ghostIcon}>
            <Repeat size={16} aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-2.5 font-mono text-[10px] text-text-tertiary">
          <span className="tabular-nums">{formatTime(position)}</span>
          <SeekBar className="w-[420px]" />
          <span className="tabular-nums">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right — desktop only */}
      <div className="hidden w-[360px] items-center justify-end gap-3.5 lg:flex">
        {/* The queue doesn't carry its source playlist yet, so no "From …"
            label here — add one when PlayableTrack grows a source field. */}
        {!signedIn && (
          <button
            type="button"
            onClick={promptSignIn}
            className="flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.5px] text-accent transition-colors hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Lock size={13} aria-hidden />
            Save · Sign in
          </button>
        )}
        {signedIn && (
          <button type="button" aria-label="Queue" className={ghostIcon}>
            <ListMusic size={17} aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label={muted ? "Unmute" : "Mute"}
          aria-pressed={muted}
          onClick={toggleMute}
          className={ghostIcon}
        >
          {muted ? <VolumeX size={17} aria-hidden /> : <Volume2 size={17} aria-hidden />}
        </button>
        <button
          type="button"
          aria-label="Expand player"
          onClick={() => setExpanded(true)}
          className={ghostIcon}
        >
          <Maximize2 size={15} aria-hidden />
        </button>
        {!signedIn && (
          <ButtonLink href="/welcome" size="sm" className="shrink-0">
            SIGN UP
          </ButtonLink>
        )}
      </div>
    </section>
  );
};

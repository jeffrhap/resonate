"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Platform } from "@/lib/data";

export type PlayablePlatform = Extract<Platform, "youtube" | "soundcloud">;

export type PlayableTrack = {
  title: string;
  artist: string;
  platform: PlayablePlatform;
  url: string;
  duration: string;
  artworkUrl: string;
};

// Spotify rows render but aren't playable yet (no integration) — drop them
// from the queue so next/prev never lands on a dead track.
export const toPlayableQueue = (
  tracks: {
    title: string;
    artist: string;
    platform: Platform;
    url: string;
    duration: string;
    artworkUrl: string;
  }[],
): PlayableTrack[] =>
  tracks.flatMap((t) =>
    t.platform === "spotify"
      ? []
      : [
          {
            title: t.title,
            artist: t.artist,
            platform: t.platform,
            url: t.url,
            duration: t.duration,
            artworkUrl: t.artworkUrl,
          },
        ],
  );

/** One-shot seek command for the mounted player. A fresh object identity per
 *  seek is what re-triggers the player effect, so equal positions still fire. */
export type SeekRequest = { position: number };

type PlaybackState = {
  queue: PlayableTrack[];
  index: number;
  playing: boolean;
  position: number;
  duration: number;
  muted: boolean;
  expanded: boolean;
  seekRequest: SeekRequest | null;
};

type PlaybackContextValue = PlaybackState & {
  current: PlayableTrack | null;
  upNext: PlayableTrack[];
  playQueue: (queue: PlayableTrack[], index: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
  /** Players report their real state here (e.g. pause clicked inside the embed). */
  setPlaying: (playing: boolean) => void;
  setProgress: (position: number, duration: number) => void;
  /** Jump to a position (seconds). Updates the UI optimistically; the mounted
   *  player picks the command up via `seekRequest`. */
  seek: (position: number) => void;
  toggleMute: () => void;
  setExpanded: (expanded: boolean) => void;
};

const INITIAL: PlaybackState = {
  queue: [],
  index: 0,
  playing: false,
  position: 0,
  duration: 0,
  muted: false,
  expanded: false,
  seekRequest: null,
};

const PlaybackContext = createContext<PlaybackContextValue | null>(null);

export const PlaybackProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<PlaybackState>(INITIAL);

  // Track changes clear seekRequest so a player remount (platform switch)
  // can't replay a seek that belonged to the previous track.
  const playQueue = useCallback((queue: PlayableTrack[], index: number) => {
    setState((s) => ({
      ...s,
      queue,
      index,
      playing: true,
      position: 0,
      duration: 0,
      seekRequest: null,
    }));
  }, []);
  const toggle = useCallback(() => setState((s) => ({ ...s, playing: !s.playing })), []);
  const next = useCallback(
    () =>
      setState((s) =>
        s.index + 1 < s.queue.length
          ? {
              ...s,
              index: s.index + 1,
              playing: true,
              position: 0,
              duration: 0,
              seekRequest: null,
            }
          : { ...INITIAL, muted: s.muted },
      ),
    [],
  );
  const prev = useCallback(
    () =>
      setState((s) => ({
        ...s,
        index: Math.max(0, s.index - 1),
        playing: true,
        position: 0,
        duration: 0,
        seekRequest: null,
      })),
    [],
  );
  const stop = useCallback(() => setState((s) => ({ ...INITIAL, muted: s.muted })), []);
  const setPlaying = useCallback(
    (playing: boolean) => setState((s) => (s.playing === playing ? s : { ...s, playing })),
    [],
  );
  // Players can report junk while a track is loading or failed to load (the
  // SoundCloud widget calls back with undefined on a dead URL) — never let a
  // non-finite number into state, where it'd reach the seek input's `value`.
  const setProgress = useCallback(
    (position: number, duration: number) =>
      setState((s) => ({
        ...s,
        position: Number.isFinite(position) ? position : 0,
        duration: Number.isFinite(duration) ? duration : 0,
      })),
    [],
  );
  const seek = useCallback((position: number) => {
    setState((s) => {
      if (s.duration <= 0) return s;
      const clamped = Math.min(Math.max(position, 0), s.duration);
      return { ...s, position: clamped, seekRequest: { position: clamped } };
    });
  }, []);
  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);
  const setExpanded = useCallback(
    (expanded: boolean) => setState((s) => ({ ...s, expanded })),
    [],
  );

  const value = useMemo(
    () => ({
      ...state,
      current: state.queue[state.index] ?? null,
      upNext: state.queue.slice(state.index + 1),
      playQueue,
      toggle,
      next,
      prev,
      stop,
      setPlaying,
      setProgress,
      seek,
      toggleMute,
      setExpanded,
    }),
    [state, playQueue, toggle, next, prev, stop, setPlaying, setProgress, seek, toggleMute, setExpanded],
  );

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
};

export const usePlayback = () => {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error("usePlayback must be used within PlaybackProvider");
  return ctx;
};

export const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(r).padStart(2, "0")}`;
};

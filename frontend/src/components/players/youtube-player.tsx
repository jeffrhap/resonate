"use client";

import { useEffect, useRef } from "react";
import type { SeekRequest } from "@/lib/playback";

type YTPlayer = {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: {
        onReady: (e: { target: YTPlayer }) => void;
        onStateChange: (e: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

// The IFrame API loads in two steps: the script, then an async init that
// fires the global onYouTubeIframeAPIReady — so a plain Script onLoad isn't enough.
const loadYouTubeApi = () =>
  (apiPromise ??= new Promise<YTNamespace>((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT!);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(script);
  }));

export const youtubeVideoId = (url: string) => {
  const parsed = new URL(url);
  return parsed.searchParams.get("v") ?? parsed.pathname.split("/").pop() ?? "";
};

type Props = {
  videoId: string;
  playing: boolean;
  muted: boolean;
  seekRequest: SeekRequest | null;
  onPlayingChange: (playing: boolean) => void;
  onEnded: () => void;
  onError: () => void;
  onProgress: (positionSec: number, durationSec: number) => void;
};

export const YouTubePlayer = ({
  videoId,
  playing,
  muted,
  seekRequest,
  onPlayingChange,
  onEnded,
  onError,
  onProgress,
}: Props) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  // loadVideoById fires a PAUSED event for the video it interrupts. Reporting
  // that would flip the app's playing state to false, whose effect then pauses
  // the *incoming* video — so swallow PAUSED until the new one reports PLAYING.
  const switchingRef = useRef(false);
  const videoIdRef = useRef(videoId);
  const mutedRef = useRef(muted);
  const callbacksRef = useRef({ onPlayingChange, onEnded, onError, onProgress });

  // Keep "latest value" refs in sync — declared first so it runs before the
  // effects below on every commit.
  useEffect(() => {
    videoIdRef.current = videoId;
    mutedRef.current = muted;
    callbacksRef.current = { onPlayingChange, onEnded, onError, onProgress };
  });

  useEffect(() => {
    let cancelled = false;
    let progressTimer: ReturnType<typeof setInterval> | undefined;
    const host = hostRef.current!;
    // YT.Player replaces the element it's given — hand it a child div so the
    // React-managed host node survives.
    const mount = document.createElement("div");
    host.appendChild(mount);

    loadYouTubeApi().then((yt) => {
      if (cancelled) return;
      const constructedId = videoIdRef.current;
      playerRef.current = new yt.Player(mount, {
        videoId: constructedId,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, playsinline: 1 },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            readyRef.current = true;
            if (mutedRef.current) e.target.mute();
            if (videoIdRef.current !== constructedId) {
              switchingRef.current = true;
              e.target.loadVideoById(videoIdRef.current);
            }
            progressTimer = setInterval(() => {
              const p = playerRef.current;
              if (p) callbacksRef.current.onProgress(p.getCurrentTime(), p.getDuration());
            }, 500);
          },
          onStateChange: (e) => {
            if (e.data === yt.PlayerState.ENDED) {
              callbacksRef.current.onEnded();
            } else if (e.data === yt.PlayerState.PLAYING) {
              switchingRef.current = false;
              callbacksRef.current.onPlayingChange(true);
            } else if (e.data === yt.PlayerState.PAUSED && !switchingRef.current) {
              callbacksRef.current.onPlayingChange(false);
            }
          },
          // 101/150 = embedding disabled by owner — skip to the next track.
          onError: () => callbacksRef.current.onError(),
        },
      });
    });

    return () => {
      cancelled = true;
      if (progressTimer) clearInterval(progressTimer);
      playerRef.current?.destroy();
      playerRef.current = null;
      readyRef.current = false;
      host.replaceChildren();
    };
  }, []);

  useEffect(() => {
    if (readyRef.current) {
      switchingRef.current = true;
      playerRef.current?.loadVideoById(videoId);
    }
  }, [videoId]);

  useEffect(() => {
    if (!readyRef.current) return;
    if (playing) playerRef.current?.playVideo();
    else playerRef.current?.pauseVideo();
  }, [playing]);

  useEffect(() => {
    if (!readyRef.current) return;
    if (muted) playerRef.current?.mute();
    else playerRef.current?.unMute();
  }, [muted]);

  useEffect(() => {
    if (seekRequest && readyRef.current) {
      playerRef.current?.seekTo(seekRequest.position, true);
    }
  }, [seekRequest]);

  return <div ref={hostRef} className="size-full" />;
};

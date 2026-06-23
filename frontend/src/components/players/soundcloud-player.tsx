"use client";

import { useEffect, useRef, useState } from "react";
import type { SeekRequest } from "@/lib/playback";

type SCWidget = {
  load: (url: string, options: { auto_play?: boolean; visual?: boolean; show_artwork?: boolean }) => void;
  play: () => void;
  pause: () => void;
  setVolume: (volume: number) => void;
  seekTo: (ms: number) => void;
  getPosition: (cb: (ms: number) => void) => void;
  getDuration: (cb: (ms: number) => void) => void;
  bind: (event: string, listener: () => void) => void;
  unbind: (event: string) => void;
};

type SCNamespace = {
  Widget: ((el: HTMLIFrameElement) => SCWidget) & {
    Events: { READY: string; PLAY: string; PAUSE: string; FINISH: string; ERROR: string };
  };
};

declare global {
  interface Window {
    SC?: SCNamespace;
  }
}

let apiPromise: Promise<SCNamespace> | null = null;

const loadWidgetApi = () =>
  (apiPromise ??= new Promise<SCNamespace>((resolve) => {
    if (window.SC?.Widget) return resolve(window.SC);
    const script = document.createElement("script");
    script.src = "https://w.soundcloud.com/player/api.js";
    script.onload = () => resolve(window.SC!);
    document.head.appendChild(script);
  }));

const widgetSrc = (url: string) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=true&show_artwork=true`;

type Props = {
  url: string;
  playing: boolean;
  muted: boolean;
  seekRequest: SeekRequest | null;
  onPlayingChange: (playing: boolean) => void;
  onEnded: () => void;
  onError: () => void;
  onProgress: (positionSec: number, durationSec: number) => void;
};

export const SoundCloudPlayer = ({
  url,
  playing,
  muted,
  seekRequest,
  onPlayingChange,
  onEnded,
  onError,
  onProgress,
}: Props) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const widgetRef = useRef<SCWidget | null>(null);
  const readyRef = useRef(false);
  // widget.load() fires a PAUSE event for the track it interrupts. Reporting
  // that would flip the app's playing state to false, whose effect then pauses
  // the *incoming* track — so swallow PAUSE until the new one reports PLAY.
  const switchingRef = useRef(false);
  const urlRef = useRef(url);
  const mutedRef = useRef(muted);
  const callbacksRef = useRef({ onPlayingChange, onEnded, onError, onProgress });

  // Track changes go through widget.load(), not the iframe src — freeze the
  // initial src for the lifetime of the iframe.
  const [initialSrc] = useState(() => widgetSrc(url));

  // Keep "latest value" refs in sync — declared first so it runs before the
  // effects below on every commit.
  useEffect(() => {
    urlRef.current = url;
    mutedRef.current = muted;
    callbacksRef.current = { onPlayingChange, onEnded, onError, onProgress };
  });

  useEffect(() => {
    let cancelled = false;
    let progressTimer: ReturnType<typeof setInterval> | undefined;
    let unbind: (() => void) | undefined;

    loadWidgetApi().then((sc) => {
      if (cancelled || !iframeRef.current) return;
      const widget = sc.Widget(iframeRef.current);
      const constructedUrl = urlRef.current;
      widget.bind(sc.Widget.Events.READY, () => {
        readyRef.current = true;
        if (mutedRef.current) widget.setVolume(0);
        if (urlRef.current !== constructedUrl) {
          switchingRef.current = true;
          widget.load(urlRef.current, { auto_play: true, visual: true, show_artwork: true });
        }
      });
      widget.bind(sc.Widget.Events.PLAY, () => {
        switchingRef.current = false;
        callbacksRef.current.onPlayingChange(true);
      });
      widget.bind(sc.Widget.Events.PAUSE, () => {
        if (!switchingRef.current) callbacksRef.current.onPlayingChange(false);
      });
      widget.bind(sc.Widget.Events.FINISH, () => callbacksRef.current.onEnded());
      widget.bind(sc.Widget.Events.ERROR, () => callbacksRef.current.onError());
      widgetRef.current = widget;
      // getPosition/getDuration are async-callback APIs — nest to read both.
      progressTimer = setInterval(() => {
        const w = widgetRef.current;
        if (!w) return;
        w.getDuration((ms) => w.getPosition((pos) => callbacksRef.current.onProgress(pos / 1000, ms / 1000)));
      }, 500);
      unbind = () => {
        // Matters for strict-mode remounts, where the iframe survives. On a
        // real unmount the iframe is already detached (contentWindow gone) and
        // the widget API throws — its listeners die with the iframe anyway.
        try {
          for (const event of Object.values(sc.Widget.Events)) widget.unbind(event);
        } catch {
          /* iframe already detached */
        }
      };
    });

    return () => {
      cancelled = true;
      if (progressTimer) clearInterval(progressTimer);
      unbind?.();
      widgetRef.current = null;
      readyRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (readyRef.current) {
      switchingRef.current = true;
      widgetRef.current?.load(url, { auto_play: true, visual: true, show_artwork: true });
    }
  }, [url]);

  useEffect(() => {
    if (!readyRef.current) return;
    if (playing) widgetRef.current?.play();
    else widgetRef.current?.pause();
  }, [playing]);

  useEffect(() => {
    if (readyRef.current) widgetRef.current?.setVolume(muted ? 0 : 100);
  }, [muted]);

  useEffect(() => {
    if (seekRequest && readyRef.current) {
      widgetRef.current?.seekTo(seekRequest.position * 1000);
    }
  }, [seekRequest]);

  return (
    <iframe
      ref={iframeRef}
      src={initialSrc}
      title="SoundCloud player"
      allow="autoplay; encrypted-media"
      className="size-full border-0"
    />
  );
};

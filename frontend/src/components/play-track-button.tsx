"use client";

import { Music, Pause, Play } from "lucide-react";
import { platformBgClass, platformLabel, platformTextClass } from "@/lib/data";
import { toPlayableQueue, usePlayback } from "@/lib/playback";

// `tracks` is the row's playlist (server-fetched via dal/playlists).
type TrackInput = Parameters<typeof toPlayableQueue>[0];

export const PlayTrackButton = ({
  tracks,
  index,
}: {
  tracks: TrackInput;
  index: number;
}) => {
  const { current, playing, playQueue, toggle, setExpanded } = usePlayback();
  const track = tracks[index];
  const queue = toPlayableQueue(tracks);
  const queueIndex = queue.findIndex((t) => t.url === track.url);
  const isCurrent = current?.url === track.url;

  const square = `flex size-11 shrink-0 items-center justify-center rounded-[7px] text-bg lg:size-10 ${platformBgClass[track.platform]}`;

  // Not in the playable queue (e.g. Spotify) — keep the static icon tile.
  if (queueIndex < 0) {
    return (
      <span aria-hidden className={square}>
        <Music size={16} />
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
      onClick={() => {
        if (isCurrent) toggle();
        else {
          playQueue(queue, queueIndex);
          setExpanded(true);
        }
      }}
      className={`group/play ${square} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
    >
      {isCurrent ? (
        playing ? (
          <Pause size={16} fill="currentColor" aria-hidden />
        ) : (
          <Play size={16} fill="currentColor" aria-hidden />
        )
      ) : (
        <>
          <Music size={16} aria-hidden className="group-hover/play:hidden group-focus-visible/play:hidden" />
          <Play
            size={16}
            fill="currentColor"
            aria-hidden
            className="hidden group-hover/play:block group-focus-visible/play:block"
          />
        </>
      )}
    </button>
  );
};

// The song's title/artist — clicking it plays the track and opens the full
// player. Spotify rows (not playable yet) render the same markup, inert.
export const PlayTrackTitle = ({
  tracks,
  index,
}: {
  tracks: TrackInput;
  index: number;
}) => {
  const { current, playQueue, setExpanded } = usePlayback();
  const track = tracks[index];
  const queue = toPlayableQueue(tracks);
  const queueIndex = queue.findIndex((t) => t.url === track.url);
  const isCurrent = current?.url === track.url;

  const inner = (
    <>
      <h3 className="truncate text-sm font-semibold">{track.title}</h3>
      <p className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.5px] text-text-tertiary">
        {track.artist}
        <span aria-hidden className="lg:hidden">·</span>
        <span className={`lg:hidden ${platformTextClass[track.platform]}`}>
          {platformLabel[track.platform]}
        </span>
      </p>
    </>
  );

  if (queueIndex < 0) {
    return <div className="flex min-w-0 flex-1 flex-col gap-1">{inner}</div>;
  }

  const open = () => {
    if (!isCurrent) playQueue(queue, queueIndex);
    setExpanded(true);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${track.title}`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {inner}
    </div>
  );
};

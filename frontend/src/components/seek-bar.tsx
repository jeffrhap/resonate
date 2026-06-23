"use client";

import { useState } from "react";
import { usePlayback } from "@/lib/playback";

// Shared seek logic for any progress visual. A native range input keeps the
// keyboard/screen-reader semantics free. While dragging we only scrub locally —
// the real seek fires once on release, so the embedded players aren't spammed
// with seekTo calls mid-drag. `pct` includes the in-flight scrub so the visual
// follows the pointer.
export const useSeekBar = () => {
  const { position, duration, seek } = usePlayback();
  const [scrub, setScrub] = useState<number | null>(null);

  const value = Math.min(scrub ?? position, duration);
  const pct = duration > 0 ? (value / duration) * 100 : 0;

  const commit = () => {
    if (scrub !== null) {
      seek(scrub);
      setScrub(null);
    }
  };

  const inputProps = {
    type: "range",
    "aria-label": "Seek",
    min: 0,
    max: duration > 0 ? duration : 1,
    step: "any",
    value,
    disabled: duration <= 0,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setScrub(Number(e.target.value)),
    onPointerUp: commit,
    // Arrow/Home/End/Page keys scrub via onChange; commit when the key lifts.
    onKeyUp: commit,
  } satisfies React.ComponentProps<"input">;

  return { pct, inputProps };
};

// Bar-style seeker, styled to match the passive progress bars. The accent fill
// is painted with a gradient since the native track can't be split.
export const SeekBar = ({ className = "" }: { className?: string }) => {
  const { pct, inputProps } = useSeekBar();

  return (
    <input
      {...inputProps}
      style={{
        background: `linear-gradient(to right, var(--color-accent) ${pct}%, var(--color-surface-hover) ${pct}%)`,
      }}
      className={`h-1 cursor-pointer appearance-none rounded-full disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent [&::-moz-range-thumb]:opacity-0 [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:opacity-0 hover:[&::-moz-range-thumb]:opacity-100 hover:[&::-webkit-slider-thumb]:opacity-100 focus-visible:[&::-moz-range-thumb]:opacity-100 focus-visible:[&::-webkit-slider-thumb]:opacity-100 ${className}`.trim()}
    />
  );
};

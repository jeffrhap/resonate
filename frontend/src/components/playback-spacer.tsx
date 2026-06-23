"use client";

import { usePlayback } from "@/lib/playback";

// Reserves bottom space for the fixed Now Playing dock so it never covers page
// content. The dock only mounts while something is playing; on mobile it sits
// above the tab bar (main already pads for that), on desktop it's pinned to the
// bottom edge (main has no bottom padding there). Heights match the dock.
export const PlaybackSpacer = () => {
  const { current } = usePlayback();
  if (!current) return null;
  return <div aria-hidden className="h-16 lg:h-28" />;
};

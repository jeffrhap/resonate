import type { Platform } from "@/lib/data";

// Presentation helpers — display strings are computed here (and in the DAL),
// never stored. Shared by server (DAL/pages) and client, so no directive.

// Count + plural noun that reflects what's inside: long items (DJ sets,
// livesets, mixes) read as "SETS", short ones as "TRACKS" — classified by the
// average known item length, so a playlist of full sets stops reading as
// "N TRACKS". Pass each item's durationSec; unknown durations are still counted
// but don't sway the noun, and an all-unknown playlist falls back to "TRACKS".
const SET_THRESHOLD_SEC = 20 * 60;
export const itemCountLabel = (durations: readonly (number | null | undefined)[]) => {
  const n = durations.length;
  const known = durations.filter((d): d is number => typeof d === "number" && d > 0);
  const avg = known.length ? known.reduce((sum, d) => sum + d, 0) / known.length : 0;
  const noun = avg >= SET_THRESHOLD_SEC ? "SET" : "TRACK";
  return `${n} ${noun}${n === 1 ? "" : "S"}`;
};

/** Total runtime as "4H 53M" / "52M". Empty when unknown — track durations
 *  aren't in oEmbed, so they're null until the platform integration lands;
 *  callers omit the field rather than render a meaningless "0M". */
export const durationLabel = (totalSec: number) => {
  const h = Math.floor(totalSec / 3600);
  const m = Math.round((totalSec % 3600) / 60);
  if (h === 0 && m === 0) return "";
  return h > 0 ? `${h}H ${String(m).padStart(2, "0")}M` : `${m}M`;
};

/** A single track's length as "1:28:59" / "6:12". */
export const clockLabel = (sec?: number | null) => {
  if (!sec || sec <= 0) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
};

/** Avatar fallback letter. */
export const initialOf = (name?: string | null) =>
  (name?.trim()?.[0] ?? "?").toUpperCase();

/** Distinct platforms across a track list, in first-seen order. */
export const distinctPlatforms = (platforms: Platform[]): Platform[] => [
  ...new Set(platforms),
];

/** Relative "2H AGO" / "3D AGO" / "JUST NOW" (uppercase). */
export const agoLabel = (date: Date, now: Date) => {
  const sec = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
  if (sec < 60) return "JUST NOW";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}M AGO`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}H AGO`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}D AGO`;
  const wk = Math.floor(day / 7);
  return `${wk}W AGO`;
};

/** Relative "SAVED 2D AGO" — crate cards. */
export const savedAgoLabel = (date: Date, now: Date) => `SAVED ${agoLabel(date, now)}`;

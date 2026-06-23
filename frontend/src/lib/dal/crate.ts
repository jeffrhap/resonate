import "server-only";
import { cache } from "react";
import type { Platform } from "@/lib/data";
import { platformLabel } from "@/lib/data";
import { db } from "@/lib/db";
import {
  distinctPlatforms,
  durationLabel,
  itemCountLabel,
  savedAgoLabel,
} from "@/lib/format";

// Private reads — callers pass the authenticated user's id (pages get it from
// requireUser()/getCurrentUser()). Display strings are computed here, not stored.

const FALLBACK_COVER = "/images/generated-1781017293939.png";
const STAMP_ROTATIONS = [-7, 5, -5, 6, -6, 7];

const dominantPlatform = (platforms: Platform[]): Platform =>
  platforms[0] ?? "soundcloud";

type PlaylistWithTracks = {
  id: string;
  name: string;
  spineColor: string;
  coverUrl: string | null;
  owner: { name: string; handle: string };
  tracks: { track: { platform: string; durationSec: number | null } }[];
};

const summarize = (p: PlaylistWithTracks) => {
  const platforms = distinctPlatforms(p.tracks.map((t) => t.track.platform as Platform));
  const totalSec = p.tracks.reduce((sum, t) => sum + (t.track.durationSec ?? 0), 0);
  return { platforms, totalSec };
};

/** Own playlists ("collections") + saved playlists ("recently saved") + stats. */
export const getCrateForUser = cache(async (userId: string) => {
  const [own, saved] = await Promise.all([
    db.playlist.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: "desc" },
      include: {
        owner: { select: { name: true, handle: true } },
        tracks: { include: { track: { select: { platform: true, durationSec: true } } } },
      },
    }),
    db.crateItem.findMany({
      where: { userId },
      orderBy: { savedAt: "desc" },
      include: {
        playlist: {
          include: {
            owner: { select: { name: true, handle: true } },
            tracks: { include: { track: { select: { platform: true, durationSec: true } } } },
          },
        },
      },
    }),
  ]);

  const now = new Date();

  const collections = own.map((p) => ({
    id: p.id,
    name: p.name,
    tracks: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
    spineColor: p.spineColor,
  }));

  const recentlySaved = saved.map((item, i) => {
    const p = item.playlist;
    const { platforms, totalSec } = summarize(p);
    const platform = dominantPlatform(platforms);
    return {
      id: p.id,
      title: p.name,
      cover: p.coverUrl ?? FALLBACK_COVER,
      curator: p.owner.name.toUpperCase(),
      curatorHandle: p.owner.handle,
      platform,
      count: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
      duration: durationLabel(totalSec),
      savedAgo: savedAgoLabel(item.savedAt, now),
      stamp: `${platformLabel[platform]} / MIX`,
      stampRotation: STAMP_ROTATIONS[i % STAMP_ROTATIONS.length],
    };
  });

  return {
    collections,
    recentlySaved,
    stats: `${saved.length} SAVED · ${collections.length} COLLECTIONS`,
  };
});

/** Home sidebar rail — most recent crate saves. */
export const getCrateRail = cache(async (userId: string) => {
  const saved = await db.crateItem.findMany({
    where: { userId },
    orderBy: { savedAt: "desc" },
    take: 4,
    include: {
      playlist: {
        include: {
          owner: { select: { name: true, handle: true } },
          tracks: { include: { track: { select: { platform: true, durationSec: true } } } },
        },
      },
    },
  });

  return {
    count: await db.crateItem.count({ where: { userId } }),
    items: saved.map((item) => {
      const p = item.playlist;
      const { platforms, totalSec } = summarize(p);
      return {
        id: p.id,
        title: p.name,
        meta: `${platformLabel[dominantPlatform(platforms)]} · ${p.tracks.length} TRK`,
        duration: durationLabel(totalSec),
        spineColor: p.spineColor,
      };
    }),
  };
});

/** Which playlists the viewer has saved — for bookmark/save toggles. */
export const getCratePlaylistIds = cache(async (userId: string) => {
  const items = await db.crateItem.findMany({
    where: { userId },
    select: { playlistId: true },
  });
  return new Set(items.map((i) => i.playlistId));
});

import "server-only";
import { cache } from "react";
import type { Platform } from "@/lib/data";
import { db } from "@/lib/db";
import {
  agoLabel,
  clockLabel,
  distinctPlatforms,
  durationLabel,
  initialOf,
  itemCountLabel,
} from "@/lib/format";

// Playlists with null cover (e.g. the bootstrap starter playlist) fall back to a
// shared cover so <Image> always has a src.
export const FALLBACK_COVER = "/images/generated-1781017293939.png";

export type PlaylistTrackView = {
  id: string; // PlaylistTrack id (reorder/remove)
  trackId: string; // Track id (add-to-collections)
  title: string;
  artist: string;
  platform: Platform;
  url: string;
  artworkUrl: string;
  durationSec: number;
  duration: string;
  addedBy: { name: string; handle: string; initial: string; color: string };
};

export type PlaylistView = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  cover: string;
  owner: { name: string; handle: string; initial: string; color: string };
  trackCount: string;
  duration: string;
  platforms: Platform[];
  tracks: PlaylistTrackView[];
};

export type RotationItem = {
  id: string;
  index: string;
  title: string;
  cover: string;
  curator: string;
  curatorHandle: string;
  platform: Platform;
  count: string;
  duration: string;
  quote: string;
  time: string;
};

/** Home rotation — latest playlists from people the viewer follows (accepted).
 *  Guests (and viewers who follow no one) fall back to the newest playlists. */
export const getRotation = cache(
  async (viewerId: string | null): Promise<RotationItem[]> => {
    const followedIds = viewerId
      ? (
          await db.follow.findMany({
            where: { followerId: viewerId, status: "accepted" },
            select: { followingId: true },
          })
        ).map((f) => f.followingId)
      : [];

    const playlists = await db.playlist.findMany({
      where: followedIds.length > 0 ? { ownerId: { in: followedIds } } : {},
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: {
        owner: { select: { name: true, handle: true } },
        tracks: { include: { track: { select: { platform: true, durationSec: true } } } },
      },
    });

    const now = new Date();
    return playlists.map((p, i) => {
      const platforms = distinctPlatforms(p.tracks.map((t) => t.track.platform as Platform));
      const totalSec = p.tracks.reduce((sum, t) => sum + (t.track.durationSec ?? 0), 0);
      return {
        id: p.id,
        index: String(i + 1).padStart(2, "0"),
        title: p.name,
        cover: p.coverUrl ?? FALLBACK_COVER,
        curator: p.owner.name.toUpperCase(),
        curatorHandle: p.owner.handle,
        platform: platforms[0] ?? "soundcloud",
        count: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
        duration: durationLabel(totalSec),
        quote: p.description ? `“${p.description}”` : "",
        time: agoLabel(p.updatedAt, now),
      };
    });
  },
);

/** Full playlist + ordered tracks for the detail/edit pages. Public read. */
export const getPlaylistById = cache(
  async (id: string): Promise<PlaylistView | null> => {
    const p = await db.playlist.findUnique({
      where: { id },
      include: {
        owner: { select: { name: true, handle: true, color: true } },
        tracks: {
          orderBy: { position: "asc" },
          include: {
            track: true,
            addedBy: { select: { name: true, handle: true, color: true } },
          },
        },
      },
    });
    if (!p) return null;

    const tracks: PlaylistTrackView[] = p.tracks.map((pt) => {
      const by =
        pt.addedBy ??
        { name: p.owner.name, handle: p.owner.handle, color: p.owner.color };
      return {
        id: pt.id,
        trackId: pt.trackId,
        title: pt.track.title,
        artist: pt.track.artist ?? "",
        platform: pt.track.platform as Platform,
        url: pt.track.url,
        artworkUrl: pt.track.artworkUrl ?? "",
        durationSec: pt.track.durationSec ?? 0,
        duration: clockLabel(pt.track.durationSec),
        addedBy: {
          name: by.name,
          handle: by.handle,
          initial: initialOf(by.name),
          color: by.color ?? "#62657a",
        },
      };
    });

    const totalSec = tracks.reduce((sum, t) => sum + t.durationSec, 0);

    return {
      id: p.id,
      ownerId: p.ownerId,
      name: p.name,
      description: p.description ?? "",
      cover: p.coverUrl ?? FALLBACK_COVER,
      owner: {
        name: p.owner.name,
        handle: p.owner.handle,
        initial: initialOf(p.owner.name),
        color: p.owner.color ?? "#62657a",
      },
      trackCount: itemCountLabel(tracks.map((t) => t.durationSec)),
      duration: durationLabel(totalSec),
      platforms: distinctPlatforms(tracks.map((t) => t.platform)),
      tracks,
    };
  },
);

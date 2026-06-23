import "server-only";
import type { FollowState } from "@/components/follow-button";
import type { Platform } from "@/lib/data";
import { platformLabel } from "@/lib/data";
import { db } from "@/lib/db";
import { clockLabel, distinctPlatforms, initialOf, itemCountLabel } from "@/lib/format";

const FALLBACK_COVER = "/images/generated-1781017293939.png";

export type SearchResults = Awaited<ReturnType<typeof search>>;

/** Public catalog search — Postgres case-insensitive `contains` across
 *  playlists (by name), people (name/handle), and tracks (title/artist).
 *  Pass the viewer to get real follow state on people results. */
export const search = async (qRaw: string, viewerId: string | null = null) => {
  // Clamp: search is unauthenticated, and long multi-wildcard strings make
  // expensive ILIKE scans.
  const q = qRaw.trim().slice(0, 100);
  const empty = {
    query: q,
    total: 0,
    topResult: null as null | {
      id: string;
      kicker: string;
      title: string;
      curator: string;
      curatorHandle: string;
      platformsLabel: string;
      platform: Platform;
      cover: string;
      stamp: string;
    },
    playlists: [] as {
      id: string;
      name: string;
      tracks: string;
      cover: string;
      platforms: Platform[];
    }[],
    people: [] as {
      id: string;
      name: string;
      handle: string;
      initial: string;
      color: string;
      isDemo: boolean;
      self: boolean;
      state: FollowState;
    }[],
    tracks: [] as {
      title: string;
      artist: string;
      platform: Platform;
      duration: string;
    }[],
  };
  if (!q) return empty;

  // Prisma doesn't escape LIKE wildcards in `contains` — without this, `%`
  // matches everything and `_` matches any character.
  const escaped = q.replace(/[\\%_]/g, "\\$&");
  const like = { contains: escaped, mode: "insensitive" as const };

  const [playlistRows, peopleRows, trackRows] = await Promise.all([
    db.playlist.findMany({
      where: { name: like },
      take: 12,
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { name: true, handle: true } },
        tracks: { include: { track: { select: { platform: true, durationSec: true } } } },
      },
    }),
    db.user.findMany({
      where: { OR: [{ name: like }, { handle: like }] },
      take: 8,
      select: { id: true, name: true, handle: true, color: true, isDemo: true },
    }),
    db.track.findMany({
      where: { OR: [{ title: like }, { artist: like }] },
      take: 12,
    }),
  ]);

  const playlists = playlistRows.map((p) => ({
    id: p.id,
    name: p.name,
    tracks: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
    cover: p.coverUrl ?? FALLBACK_COVER,
    platforms: distinctPlatforms(p.tracks.map((t) => t.track.platform as Platform)),
  }));

  const followStates = new Map<string, string>();
  if (viewerId && peopleRows.length > 0) {
    const rows = await db.follow.findMany({
      where: {
        followerId: viewerId,
        followingId: { in: peopleRows.map((u) => u.id) },
      },
      select: { followingId: true, status: true },
    });
    for (const r of rows) followStates.set(r.followingId, r.status);
  }

  const people = peopleRows.map((u) => ({
    id: u.id,
    name: u.name,
    handle: `@${u.handle}`,
    initial: initialOf(u.name),
    color: u.color ?? "#62657a",
    isDemo: u.isDemo,
    self: u.id === viewerId,
    state: (followStates.get(u.id) as FollowState | undefined) ?? "none",
  }));

  const tracks = trackRows.map((t) => ({
    title: t.title,
    artist: t.artist ?? "",
    platform: t.platform as Platform,
    duration: clockLabel(t.durationSec),
  }));

  // Top result = the best playlist match, if any.
  const top = playlistRows[0];
  const topResult = top
    ? {
        id: top.id,
        kicker: "PLAYLIST",
        title: top.name,
        curator: top.owner.name.toUpperCase(),
        curatorHandle: top.owner.handle,
        platformsLabel:
          playlists[0].platforms.map((p) => platformLabel[p]).join(" · ") ||
          "RESONATE",
        platform: playlists[0].platforms[0] ?? ("soundcloud" as Platform),
        cover: top.coverUrl ?? FALLBACK_COVER,
        stamp: "TOP MATCH",
      }
    : null;

  return {
    query: q,
    total: playlists.length + people.length + tracks.length,
    topResult,
    playlists,
    people,
    tracks,
  };
};

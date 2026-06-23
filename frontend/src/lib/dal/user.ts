import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth-server";
import type { Platform } from "@/lib/data";
import { FALLBACK_COVER } from "@/lib/dal/playlists";
import { db } from "@/lib/db";
import { distinctPlatforms, initialOf, itemCountLabel } from "@/lib/format";

// Data Access Layer — server-only reads. `cache()` memoises within a render pass
// so multiple components can call these without duplicate queries.

/** The current viewer, or null when signed out (public pages tolerate null). */
export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

export type ProfilePlaylistView = {
  id: string;
  name: string;
  tracks: string;
  cover: string;
  platforms: Platform[];
};

export type ProfileView = {
  name: string;
  handle: string;
  initial: string;
  image: string | null;
  bio: string;
  platforms: Platform[];
  stats: [string, string][];
  playlists: ProfilePlaylistView[];
};

/** The viewer's own profile page: identity, connected platforms, stats, playlists. */
export const getProfileForUser = cache(
  async (userId: string): Promise<ProfileView | null> => {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        handle: true,
        image: true,
        bio: true,
        connectedAccounts: { select: { platform: true } },
        _count: {
          select: {
            followers: { where: { status: "accepted" } },
            following: { where: { status: "accepted" } },
          },
        },
        playlists: {
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            name: true,
            coverUrl: true,
            tracks: { select: { track: { select: { platform: true, durationSec: true } } } },
          },
        },
      },
    });
    if (!user) return null;

    return {
      name: user.name,
      handle: `@${user.handle}`,
      initial: initialOf(user.name),
      image: user.image,
      bio: user.bio ?? "",
      platforms: user.connectedAccounts.map((a) => a.platform as Platform),
      stats: [
        [user._count.followers.toLocaleString("en-US"), "FOLLOWERS"],
        [user._count.following.toLocaleString("en-US"), "FOLLOWING"],
        [String(user.playlists.length), "PLAYLISTS"],
      ],
      playlists: user.playlists.map((p) => ({
        id: p.id,
        name: p.name,
        tracks: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
        cover: p.coverUrl ?? FALLBACK_COVER,
        platforms: distinctPlatforms(
          p.tracks.map((t) => t.track.platform as Platform),
        ),
      })),
    };
  },
);

/** Public profile read by handle (used by profile/[handle]). */
export const getUserByHandle = cache(async (handle: string) =>
  db.user.findUnique({
    where: { handle },
    select: {
      id: true,
      name: true,
      handle: true,
      image: true,
      color: true,
      bio: true,
      isDemo: true,
    },
  }),
);

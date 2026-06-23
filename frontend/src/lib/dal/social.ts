import "server-only";
import { cache } from "react";
import type { FollowState } from "@/components/follow-button";
import { db } from "@/lib/db";
import { initialOf } from "@/lib/format";

// Social reads. Full-table follow/crate scans are fine at POC scale (a dozen
// users); taste match and shared-mix strings are computed here, never stored.

export type DirectoryPerson = {
  id: string;
  name: string;
  handle: string; // "@maya"
  initial: string;
  color: string;
  isDemo: boolean;
  taste: string; // "TOP: NIGHT DRIVES · SUNDAY SOUL"
  shared: string; // "SHARED 3 MIXES · 4 MUTUAL"
  meta: string; // compact line for the add-friends modal
  match: string; // "94%"
  state: FollowState;
};

export type FriendRequestView = {
  id: string; // requester's user id
  name: string;
  handle: string; // raw, no "@"
  initial: string;
  color: string;
  meta: string;
  requestMeta: string;
};

const FALLBACK_COLOR = "#62657a";

const pairKey = (followerId: string, followingId: string) =>
  `${followerId}:${followingId}`;

/** Everything the Friends page needs: requests, directory, following count. */
export const getFriendsPageData = cache(async (viewerId: string) => {
  const [users, follows, crateLinks] = await Promise.all([
    db.user.findMany({
      where: { id: { not: viewerId } },
      select: {
        id: true,
        name: true,
        handle: true,
        color: true,
        isDemo: true,
        playlists: {
          orderBy: { updatedAt: "desc" },
          take: 3,
          select: { name: true },
        },
      },
    }),
    db.follow.findMany({
      select: { followerId: true, followingId: true, status: true },
    }),
    db.crateItem.findMany({
      select: { userId: true, playlist: { select: { ownerId: true } } },
    }),
  ]);

  const acceptedFollowing = new Map<string, Set<string>>();
  const statusByPair = new Map<string, string>();
  for (const f of follows) {
    statusByPair.set(pairKey(f.followerId, f.followingId), f.status);
    if (f.status === "accepted") {
      const set = acceptedFollowing.get(f.followerId) ?? new Set<string>();
      set.add(f.followingId);
      acceptedFollowing.set(f.followerId, set);
    }
  }
  const viewerFollows = acceptedFollowing.get(viewerId) ?? new Set<string>();

  // savesByUser: userId -> ownerId -> how many of that owner's playlists they saved
  const savesByUser = new Map<string, Map<string, number>>();
  for (const c of crateLinks) {
    const byOwner = savesByUser.get(c.userId) ?? new Map<string, number>();
    byOwner.set(c.playlist.ownerId, (byOwner.get(c.playlist.ownerId) ?? 0) + 1);
    savesByUser.set(c.userId, byOwner);
  }

  const people = users.map((u) => {
    let mutuals = 0;
    const theirFollows = acceptedFollowing.get(u.id) ?? new Set<string>();
    for (const id of viewerFollows) if (theirFollows.has(id)) mutuals++;

    const shared =
      (savesByUser.get(viewerId)?.get(u.id) ?? 0) +
      (savesByUser.get(u.id)?.get(viewerId) ?? 0);

    // Deterministic stand-in for a real taste model — overlap-weighted.
    const score = Math.min(97, 36 + mutuals * 9 + shared * 7);
    const top = u.playlists.map((p) => p.name.toUpperCase()).join(" · ");
    const state =
      (statusByPair.get(pairKey(viewerId, u.id)) as FollowState | undefined) ??
      "none";

    return {
      score,
      mutuals,
      incomingPending: statusByPair.get(pairKey(u.id, viewerId)) === "pending",
      person: {
        id: u.id,
        name: u.name,
        handle: `@${u.handle}`,
        initial: initialOf(u.name),
        color: u.color ?? FALLBACK_COLOR,
        isDemo: u.isDemo,
        taste: top ? `TOP: ${top}` : `@${u.handle}`,
        shared: `SHARED ${shared} ${shared === 1 ? "MIX" : "MIXES"} · ${mutuals} MUTUAL`,
        meta: `${mutuals} MUTUAL${
          u.playlists[0] ? ` · TOP: ${u.playlists[0].name.toUpperCase()}` : ""
        }`,
        match: `${score}%`,
        state,
      } satisfies DirectoryPerson,
    };
  });

  people.sort(
    (a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name),
  );

  const requests: FriendRequestView[] = people
    .filter((p) => p.incomingPending)
    .map(({ person, mutuals }) => ({
      id: person.id,
      name: person.name,
      handle: person.handle.slice(1),
      initial: person.initial,
      color: person.color,
      meta: `${mutuals} MUTUAL · ${person.taste}`,
      requestMeta: `WANTS TO FOLLOW YOU · ${mutuals} MUTUAL · ${person.taste}`,
    }));

  return {
    followingCount: viewerFollows.size,
    requests,
    directory: people.map((p) => p.person),
  };
});

/** The viewer's relationship to one user — drives the profile FOLLOW button. */
export const getFollowState = cache(
  async (viewerId: string, targetId: string): Promise<FollowState> => {
    const row = await db.follow.findUnique({
      where: {
        followerId_followingId: { followerId: viewerId, followingId: targetId },
      },
      select: { status: true },
    });
    return (row?.status as FollowState | undefined) ?? "none";
  },
);

/** Whether a user is currently hosting a live session (ON AIR pill). */
export const isOnAir = cache(async (userId: string) =>
  Boolean(
    await db.liveSession.findFirst({
      where: { hostId: userId, status: "live" },
      select: { id: true },
    }),
  ),
);

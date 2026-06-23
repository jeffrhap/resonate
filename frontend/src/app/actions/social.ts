"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import type { FollowState } from "@/components/follow-button";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { initialOf } from "@/lib/format";

// Social mutations. Same contract as actions/playlists.ts: zod-validate →
// requireUser → authorize → write → revalidatePath, errors as { ok, error }.

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const fail = (error: string): Result<never> => ({ ok: false, error });

const id = z.string().min(1).max(64);

const revalidateSocial = (handle?: string) => {
  revalidatePath("/friends");
  revalidatePath("/"); // home rotation follows the viewer's accepted follows
  if (handle) revalidatePath(`/profile/${handle}`);
};

const followSchema = z.object({ userId: id, follow: z.boolean() });

/** Follow (sends a request; demo users auto-accept) or unfollow/cancel. */
export const setFollow = async (
  input: z.infer<typeof followSchema>,
): Promise<Result<{ state: FollowState }>> => {
  const parsed = followSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid user.");
  const user = await requireUser();
  if (parsed.data.userId === user.id) return fail("That's you.");

  const target = await db.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, handle: true, isDemo: true },
  });
  if (!target) return fail("User not found.");

  const where = {
    followerId_followingId: { followerId: user.id, followingId: target.id },
  };
  const existing = await db.follow.findUnique({ where, select: { status: true } });

  if (!parsed.data.follow) {
    if (existing) {
      await db.follow.delete({ where });
      if (existing.status === "pending") {
        // Cancelling a request retracts its notification — otherwise a
        // follow/unfollow loop mints unlimited "wants to be friends" rows.
        await db.notification.deleteMany({
          where: {
            userId: target.id,
            actorId: user.id,
            kind: "follows",
            message: "wants to be friends",
          },
        });
        revalidatePath("/notifications");
      }
    }
    revalidateSocial(target.handle);
    return { ok: true, state: "none" };
  }

  if (existing) {
    // Idempotent: re-following while pending/accepted keeps the current state.
    revalidateSocial(target.handle);
    return { ok: true, state: existing.status as FollowState };
  }

  // Demo users can't sign in to confirm, so they accept instantly — keeps the
  // single-browser demo alive. Real users get the pending → confirm flow.
  const status = target.isDemo ? "accepted" : "pending";
  await db.follow.create({
    data: { followerId: user.id, followingId: target.id, status },
  });
  if (!target.isDemo) {
    await db.notification.create({
      data: {
        userId: target.id,
        actorId: user.id,
        kind: "follows",
        message: "wants to be friends",
        href: "/friends",
      },
    });
    revalidatePath("/notifications");
  }
  revalidateSocial(target.handle);
  return { ok: true, state: status as FollowState };
};

const respondSchema = z.object({ followerId: id, accept: z.boolean() });

/** Confirm or ignore an incoming follow request. */
export const respondToRequest = async (
  input: z.infer<typeof respondSchema>,
): Promise<Result> => {
  const parsed = respondSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid request.");
  const user = await requireUser();

  const where = {
    followerId_followingId: {
      followerId: parsed.data.followerId,
      followingId: user.id,
    },
  };
  const row = await db.follow.findUnique({ where, select: { status: true } });
  if (!row || row.status !== "pending")
    return fail("This request no longer exists.");

  if (parsed.data.accept) {
    await db.follow.update({ where, data: { status: "accepted" } });
    await db.notification.create({
      data: {
        userId: parsed.data.followerId,
        actorId: user.id,
        kind: "follows",
        message: "accepted your follow request",
        href: `/profile/${user.handle}`,
      },
    });
  } else {
    await db.follow.delete({ where });
  }
  revalidateSocial();
  revalidatePath("/notifications");
  return { ok: true };
};

const shareSchema = z.object({
  playlistId: id,
  userIds: z.array(id).min(1).max(50),
  message: z.string().trim().max(280).optional(),
});

/** Share a set: one "shares" notification per recipient. */
export const sharePlaylist = async (
  input: z.infer<typeof shareSchema>,
): Promise<Result<{ count: number }>> => {
  const parsed = shareSchema.safeParse(input);
  if (!parsed.success) return fail("Pick at least one friend.");
  const user = await requireUser();

  const playlist = await db.playlist.findUnique({
    where: { id: parsed.data.playlistId },
    select: { id: true, name: true },
  });
  if (!playlist) return fail("Playlist not found.");

  // The modal only offers accepted friends, but the action must enforce it
  // too — user IDs are public via search, so unfiltered IDs would let anyone
  // notification-spam arbitrary users.
  const follows = await db.follow.findMany({
    where: {
      status: "accepted",
      OR: [
        { followerId: user.id, followingId: { in: parsed.data.userIds } },
        { followingId: user.id, followerId: { in: parsed.data.userIds } },
      ],
    },
    select: { followerId: true, followingId: true },
  });
  const recipientIds = new Set(
    follows.map((f) => (f.followerId === user.id ? f.followingId : f.followerId)),
  );
  recipientIds.delete(user.id);
  if (recipientIds.size === 0) return fail("Pick at least one friend.");

  const note = parsed.data.message ? ` — “${parsed.data.message}”` : "";
  await db.notification.createMany({
    data: [...recipientIds].map((userId) => ({
      userId,
      actorId: user.id,
      kind: "shares",
      message: `shared ${playlist.name} with you${note}`,
      href: `/playlist/${playlist.id}`,
    })),
  });
  revalidatePath("/notifications");
  return { ok: true, count: recipientIds.size };
};

export type ShareableFriend = {
  id: string;
  name: string;
  handle: string; // "@maya"
  initial: string;
  color: string;
};

/** Accepted connections (either direction) — recipients for the share modal.
 *  A read served via an action so the modal can fetch on open. */
export const getShareableFriends = async (): Promise<
  Result<{ friends: ShareableFriend[] }>
> => {
  const user = await requireUser();

  const rows = await db.follow.findMany({
    where: {
      status: "accepted",
      OR: [{ followerId: user.id }, { followingId: user.id }],
    },
    select: {
      follower: { select: { id: true, name: true, handle: true, color: true } },
      following: { select: { id: true, name: true, handle: true, color: true } },
    },
  });

  const byId = new Map<string, ShareableFriend>();
  for (const row of rows) {
    const other = row.follower.id === user.id ? row.following : row.follower;
    if (other.id === user.id) continue;
    byId.set(other.id, {
      id: other.id,
      name: other.name,
      handle: `@${other.handle}`,
      initial: initialOf(other.name),
      color: other.color ?? "#62657a",
    });
  }

  return {
    ok: true,
    friends: [...byId.values()].sort((a, b) => a.name.localeCompare(b.name)),
  };
};

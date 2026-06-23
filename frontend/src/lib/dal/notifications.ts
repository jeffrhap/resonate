import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { agoLabel, initialOf } from "@/lib/format";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";

// Notification reads. Kind strings match the UI filter tabs; action labels are
// derived per kind here so the list component stays purely presentational.

export type NotificationGroup = "TODAY" | "THIS WEEK" | "EARLIER";

export type NotificationView = {
  id: string;
  actor: string; // bold prefix; "" for system rows
  actorHandle: string | null; // raw, no "@" — null for system rows
  initial: string;
  color: string;
  system: boolean;
  live: boolean;
  message: string;
  time: string;
  unread: boolean;
  group: NotificationGroup;
  kind: string; // "live" | "shares" | "follows" | "system"
  action?: { label: string; href: string };
};

const ACTION_LABELS: Record<string, string> = {
  live: "TUNE IN",
  shares: "LISTEN",
  follows: "VIEW",
  system: "OPEN",
};

const SYSTEM_COLOR = "#15161e";

const groupOf = (createdAt: Date, now: Date): NotificationGroup => {
  if (createdAt.toDateString() === now.toDateString()) return "TODAY";
  const days = (now.getTime() - createdAt.getTime()) / 86_400_000;
  return days < 7 ? "THIS WEEK" : "EARLIER";
};

export const getNotificationsForUser = cache(
  async (userId: string): Promise<NotificationView[]> => {
    const rows = await db.notification.findMany({
      where: { userId, ...(LIVE_SESSIONS_ENABLED ? {} : { kind: { not: "live" } }) },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { actor: { select: { name: true, handle: true, color: true } } },
    });

    const now = new Date();
    return rows.map((n) => {
      const actorName = n.actor?.name ?? "";
      // Early rows stored the actor's name inside the message; strip it so the
      // bold actor prefix isn't duplicated.
      const message = actorName && n.message.startsWith(actorName)
        ? n.message.slice(actorName.length).trim()
        : n.message;

      return {
        id: n.id,
        actor: actorName,
        actorHandle: n.actor?.handle ?? null,
        initial: n.actor ? initialOf(actorName) : "R",
        color: n.actor?.color ?? SYSTEM_COLOR,
        system: !n.actor,
        live: n.kind === "live",
        message,
        time: agoLabel(n.createdAt, now),
        unread: n.readAt === null,
        group: groupOf(n.createdAt, now),
        kind: n.kind,
        action: n.href
          ? { label: ACTION_LABELS[n.kind] ?? "OPEN", href: n.href }
          : undefined,
      };
    });
  },
);

/** Unread count for the header bell dot. */
export const getUnreadNotificationCount = cache(async (userId: string) =>
  db.notification.count({
    where: {
      userId,
      readAt: null,
      ...(LIVE_SESSIONS_ENABLED ? {} : { kind: { not: "live" } }),
    },
  }),
);

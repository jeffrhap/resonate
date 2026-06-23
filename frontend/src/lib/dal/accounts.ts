import "server-only";
import { cache } from "react";
import type { Platform } from "@/lib/data";
import { db } from "@/lib/db";
import { agoLabel } from "@/lib/format";

// Connection state for the /connected-accounts page. Sources of truth:
//   YouTube    → the Google `Account` row's scope (established at sign-in).
//   SoundCloud → a `ConnectedAccount` row (honor-system profile-URL paste).
//   Spotify    → not integrated ("coming soon").

const YOUTUBE_SCOPE = "youtube.readonly";

const PLATFORM_META: Record<Platform, { name: string; description: string }> = {
  spotify: { name: "Spotify", description: "Playlists, albums & your liked songs" },
  soundcloud: { name: "SoundCloud", description: "Livesets, mixes & reposts" },
  youtube: { name: "YouTube", description: "Music videos & DJ mixes" },
};

export type AccountView = {
  platform: Platform;
  name: string;
  description: string;
  connected: boolean;
  account: string | null; // "Connected as …"
  synced: string | null; // relative "2H AGO", null when never synced
  importable: boolean; // show IMPORT PLAYLISTS (YouTube only)
  canDisconnect: boolean; // SoundCloud only — YouTube is tied to Google sign-in
  comingSoon: boolean; // Spotify
};

/** All three platform cards with real connection state for the given user. */
export const getConnectedAccounts = cache(async (userId: string): Promise<AccountView[]> => {
  const [user, google, connected] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true } }),
    db.account.findFirst({
      where: { userId, providerId: "google" },
      select: { scope: true },
    }),
    db.connectedAccount.findMany({
      where: { userId },
      select: { platform: true, username: true, lastSyncedAt: true },
    }),
  ]);

  const byPlatform = new Map(connected.map((c) => [c.platform, c]));
  const now = new Date();
  const synced = (date: Date | null | undefined) => (date ? agoLabel(date, now) : null);

  const youtubeConnected = (google?.scope ?? "").includes(YOUTUBE_SCOPE);
  const sc = byPlatform.get("soundcloud");

  return [
    {
      platform: "youtube",
      ...PLATFORM_META.youtube,
      connected: youtubeConnected,
      account: youtubeConnected ? (user?.name ?? "your channel") : null,
      synced: synced(byPlatform.get("youtube")?.lastSyncedAt),
      importable: youtubeConnected,
      canDisconnect: false,
      comingSoon: false,
    },
    {
      platform: "soundcloud",
      ...PLATFORM_META.soundcloud,
      connected: Boolean(sc),
      account: sc?.username ? `@${sc.username}` : null,
      synced: synced(sc?.lastSyncedAt),
      importable: false,
      canDisconnect: Boolean(sc),
      comingSoon: false,
    },
    {
      platform: "spotify",
      ...PLATFORM_META.spotify,
      connected: false,
      account: null,
      synced: null,
      importable: false,
      canDisconnect: false,
      comingSoon: true,
    },
  ];
});

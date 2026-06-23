"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";
import {
  YouTubeError,
  getYouTubeToken,
  listMyPlaylists,
  listPlaylistItems,
  type YouTubePlaylist,
  type YouTubeTrack,
} from "@/lib/server/youtube";

// YouTube playlist import. SoundCloud import is deliberately out of scope (no
// API key → would need a client-side widget reader); SC stays connect-only.

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (error: string): Result<never> => ({ ok: false, error });

const YOUTUBE_SPINE = "#ff0033";

const ytErrorMessage = (err: unknown) =>
  err instanceof YouTubeError ? err.message : "Something went wrong talking to YouTube. Try again.";

/** Lists the signed-in user's own YouTube playlists for the import picker. */
export const getImportablePlaylists = async (): Promise<Result<{ playlists: YouTubePlaylist[] }>> => {
  const user = await requireUser();
  try {
    const token = await getYouTubeToken(user.id);
    return { ok: true, playlists: await listMyPlaylists(token) };
  } catch (err) {
    return fail(ytErrorMessage(err));
  }
};

export type ImportResult = {
  name: string;
  added: number;
  skipped: number; // items that couldn't be matched (deleted/private/over cap)
  truncated: boolean;
};

const importSchema = z.object({
  playlistIds: z.array(z.string().min(1).max(64)).min(1).max(50),
});

const dedupeByVideoId = (tracks: YouTubeTrack[]): YouTubeTrack[] => {
  const seen = new Set<string>();
  const out: YouTubeTrack[] = [];
  for (const t of tracks) {
    if (seen.has(t.videoId)) continue;
    seen.add(t.videoId);
    out.push(t);
  }
  return out;
};

/** Imports the chosen playlists into the user's own Playlists. Sequential per
 *  playlist; re-lists `mine=true` first so only the user's own playlists import. */
export const importPlaylists = async (
  input: z.infer<typeof importSchema>,
): Promise<Result<{ results: ImportResult[] }>> => {
  const parsed = importSchema.safeParse(input);
  if (!parsed.success) return fail("Pick at least one playlist to import.");
  const user = await requireUser();

  let token: string;
  let mine: YouTubePlaylist[];
  try {
    token = await getYouTubeToken(user.id);
    mine = await listMyPlaylists(token);
  } catch (err) {
    return fail(ytErrorMessage(err));
  }

  const wanted = new Set(parsed.data.playlistIds);
  const targets = mine.filter((p) => wanted.has(p.id));
  if (targets.length === 0) return fail("Those playlists are no longer available.");

  const results: ImportResult[] = [];
  try {
    for (const target of targets) {
      const { tracks, truncated } = await listPlaylistItems(token, target.id);
      const unique = dedupeByVideoId(tracks);

      const trackRows = await Promise.all(
        unique.map((t) =>
          db.track.upsert({
            where: { platform_platformId: { platform: "youtube", platformId: t.videoId } },
            update: {},
            create: {
              title: t.title,
              artist: t.channelTitle,
              platform: "youtube",
              platformId: t.videoId,
              url: `https://www.youtube.com/watch?v=${t.videoId}`,
              artworkUrl: t.thumbnailUrl,
            },
            select: { id: true },
          }),
        ),
      );

      const playlist = await db.playlist.create({
        data: {
          ownerId: user.id,
          name: target.title.slice(0, 80),
          spineColor: YOUTUBE_SPINE,
          coverUrl: unique[0]?.thumbnailUrl ?? null,
          sourcePlatform: "youtube",
          sourceUrl: `https://www.youtube.com/playlist?list=${target.id}`,
        },
        select: { id: true },
      });

      await db.playlistTrack.createMany({
        data: trackRows.map((tr, i) => ({
          playlistId: playlist.id,
          trackId: tr.id,
          position: i,
          addedById: user.id,
        })),
        skipDuplicates: true,
      });

      results.push({
        name: target.title,
        added: trackRows.length,
        skipped: Math.max(0, target.itemCount - trackRows.length),
        truncated,
      });
    }

    // Record the connection's last sync — also surfaces the YouTube profile chip.
    await db.connectedAccount.upsert({
      where: { userId_platform: { userId: user.id, platform: "youtube" } },
      update: { lastSyncedAt: new Date() },
      create: { userId: user.id, platform: "youtube", lastSyncedAt: new Date() },
    });
  } catch (err) {
    return fail(ytErrorMessage(err));
  }

  revalidatePath("/crate");
  revalidatePath("/");
  revalidatePath("/profile");
  return { ok: true, results };
};

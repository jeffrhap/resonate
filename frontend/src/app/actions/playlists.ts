"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { clockLabel, itemCountLabel } from "@/lib/format";

// Playlist & crate mutations. Every action: zod-validate → requireUser →
// authorize → write → revalidatePath. Errors come back as { ok: false, error }
// so modals can render them inline instead of blowing up the route.

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const fail = (error: string): Result<never> => ({ ok: false, error });

const id = z.string().min(1).max(64);

/** Loads a playlist and verifies the current user owns it. */
const requireOwnPlaylist = async (playlistId: string, userId: string) => {
  const playlist = await db.playlist.findUnique({
    where: { id: playlistId },
    select: { id: true, ownerId: true },
  });
  if (!playlist || playlist.ownerId !== userId) return null;
  return playlist;
};

const revalidatePlaylist = (playlistId: string) => {
  revalidatePath(`/playlist/${playlistId}`);
  revalidatePath("/crate");
  revalidatePath("/");
};

// ── Playlist lifecycle ────────────────────────────────────────────────────────

const createSchema = z.object({
  name: z.string().trim().min(1).max(80),
  spineColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  description: z.string().trim().max(280).optional(),
});

export const createPlaylist = async (
  input: z.infer<typeof createSchema>,
): Promise<Result<{ id: string }>> => {
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return fail("Enter a playlist name.");
  const user = await requireUser();

  const dup = await db.playlist.findFirst({
    where: { ownerId: user.id, name: { equals: parsed.data.name, mode: "insensitive" } },
    select: { id: true },
  });
  if (dup) return fail("You already have a playlist with this name.");

  const playlist = await db.playlist.create({
    data: {
      ownerId: user.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      spineColor: parsed.data.spineColor,
    },
    select: { id: true },
  });
  revalidatePath("/crate");
  revalidatePath("/");
  return { ok: true, id: playlist.id };
};

const renameSchema = z.object({
  playlistId: id,
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(280).optional(),
});

export const renamePlaylist = async (
  input: z.infer<typeof renameSchema>,
): Promise<Result> => {
  const parsed = renameSchema.safeParse(input);
  if (!parsed.success) return fail("Enter a playlist name.");
  const user = await requireUser();
  if (!(await requireOwnPlaylist(parsed.data.playlistId, user.id)))
    return fail("Only the owner can edit this playlist.");

  await db.playlist.update({
    where: { id: parsed.data.playlistId },
    data: { name: parsed.data.name, description: parsed.data.description || null },
  });
  revalidatePlaylist(parsed.data.playlistId);
  return { ok: true };
};

export const deletePlaylist = async (input: { playlistId: string }): Promise<Result> => {
  const parsed = z.object({ playlistId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid playlist.");
  const user = await requireUser();
  if (!(await requireOwnPlaylist(parsed.data.playlistId, user.id)))
    return fail("Only the owner can delete this playlist.");

  await db.playlist.delete({ where: { id: parsed.data.playlistId } });
  revalidatePath("/crate");
  revalidatePath("/");
  return { ok: true };
};

// ── Tracks ────────────────────────────────────────────────────────────────────

const reorderSchema = z.object({ playlistId: id, orderedIds: z.array(id).max(500) });

export const reorderTracks = async (
  input: z.infer<typeof reorderSchema>,
): Promise<Result> => {
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid track order.");
  const { playlistId, orderedIds } = parsed.data;
  const user = await requireUser();
  if (!(await requireOwnPlaylist(playlistId, user.id)))
    return fail("Only the owner can reorder this playlist.");

  const existing = await db.playlistTrack.findMany({
    where: { playlistId },
    select: { id: true },
  });
  const known = new Set(existing.map((t) => t.id));
  if (!orderedIds.every((tid) => known.has(tid))) return fail("Track list is out of date.");

  // Batch form (not interactive) — safe over the pooled pgBouncer connection.
  await db.$transaction(
    orderedIds.map((tid, position) =>
      db.playlistTrack.update({ where: { id: tid }, data: { position } }),
    ),
  );
  revalidatePlaylist(playlistId);
  return { ok: true };
};

export const removeTrack = async (input: { playlistTrackId: string }): Promise<Result> => {
  const parsed = z.object({ playlistTrackId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid track.");
  const user = await requireUser();

  const row = await db.playlistTrack.findUnique({
    where: { id: parsed.data.playlistTrackId },
    select: { id: true, playlistId: true, playlist: { select: { ownerId: true } } },
  });
  if (!row || row.playlist.ownerId !== user.id)
    return fail("Only the owner can remove tracks.");

  await db.playlistTrack.delete({ where: { id: row.id } });
  revalidatePlaylist(row.playlistId);
  return { ok: true };
};

// URL → {platform, platformId}. Spotify is intentionally unsupported (POC).
const parseTrackUrl = (raw: string) => {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const vid = url.pathname.slice(1).split("/")[0];
    return vid ? { platform: "youtube" as const, platformId: vid } : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const vid = url.pathname.startsWith("/shorts/")
      ? url.pathname.split("/")[2]
      : url.searchParams.get("v");
    return vid ? { platform: "youtube" as const, platformId: vid } : null;
  }
  if (host === "soundcloud.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length >= 2 && parts[1] !== "sets") {
      return { platform: "soundcloud" as const, platformId: `${parts[0]}/${parts[1]}` };
    }
  }
  return null;
};

// Keyless oEmbed (works for both platforms, no API keys) — title/author/artwork.
// Duration isn't part of oEmbed; it stays null until M5's platform integration.
const fetchOEmbed = async (platform: "youtube" | "soundcloud", url: string) => {
  const endpoint =
    platform === "youtube"
      ? `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
      : `https://soundcloud.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  const res = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    title?: string;
    author_name?: string;
    thumbnail_url?: string;
  };
  return data.title ? data : null;
};

const addByUrlSchema = z.object({ playlistId: id, url: z.url().max(500) });

export type AddedTrack = {
  id: string; // PlaylistTrack id
  title: string;
  artist: string;
  platform: "youtube" | "soundcloud";
  duration: string;
};

export const addTrackByUrl = async (
  input: z.infer<typeof addByUrlSchema>,
): Promise<Result<{ track: AddedTrack }>> => {
  const parsed = addByUrlSchema.safeParse(input);
  if (!parsed.success) return fail("Paste a valid track URL.");
  const { playlistId, url } = parsed.data;
  const user = await requireUser();
  if (!(await requireOwnPlaylist(playlistId, user.id)))
    return fail("Only the owner can add tracks.");

  const ref = parseTrackUrl(url);
  if (!ref) return fail("Use a YouTube or SoundCloud track URL.");

  const meta = await fetchOEmbed(ref.platform, url);
  if (!meta) return fail("Couldn't load that track — check the URL.");

  const track = await db.track.upsert({
    where: { platform_platformId: { platform: ref.platform, platformId: ref.platformId } },
    update: {},
    create: {
      title: meta.title!,
      artist: meta.author_name || null,
      platform: ref.platform,
      platformId: ref.platformId,
      url,
      artworkUrl: meta.thumbnail_url || null,
    },
  });

  const existing = await db.playlistTrack.findUnique({
    where: { playlistId_trackId: { playlistId, trackId: track.id } },
  });
  if (existing) return fail("Already in this playlist.");

  const last = await db.playlistTrack.aggregate({
    where: { playlistId },
    _max: { position: true },
  });
  const row = await db.playlistTrack.create({
    data: {
      playlistId,
      trackId: track.id,
      position: (last._max.position ?? -1) + 1,
      addedById: user.id,
    },
    select: { id: true },
  });

  revalidatePlaylist(playlistId);
  return {
    ok: true,
    track: {
      id: row.id,
      title: track.title,
      artist: track.artist ?? "",
      platform: ref.platform,
      duration: clockLabel(track.durationSec),
    },
  };
};

// Mass add: paste many URLs at once (one per line / space / comma separated).
const MAX_BATCH = 50;
const addByUrlsSchema = z.object({ playlistId: id, urls: z.string().min(1).max(8000) });

export type AddTracksResult = {
  added: AddedTrack[];
  skipped: { url: string; reason: string }[];
  truncated: boolean; // pasted more than MAX_BATCH
};

export const addTracksByUrls = async (
  input: z.infer<typeof addByUrlsSchema>,
): Promise<Result<AddTracksResult>> => {
  const parsed = addByUrlsSchema.safeParse(input);
  if (!parsed.success) return fail("Paste at least one track URL.");
  const { playlistId, urls } = parsed.data;
  const user = await requireUser();
  if (!(await requireOwnPlaylist(playlistId, user.id)))
    return fail("Only the owner can add tracks.");

  // Split on whitespace/commas; dedupe candidates while keeping paste order.
  const candidates = [...new Set(urls.split(/[\s,]+/).map((u) => u.trim()).filter(Boolean))];
  if (candidates.length === 0) return fail("Paste at least one track URL.");
  const truncated = candidates.length > MAX_BATCH;
  const batch = candidates.slice(0, MAX_BATCH);

  // Resolve metadata in parallel (network-bound), preserving order.
  const resolved = await Promise.all(
    batch.map(async (url) => {
      const ref = parseTrackUrl(url);
      if (!ref) return { ok: false as const, url, reason: "Not a YouTube or SoundCloud track URL." };
      const meta = await fetchOEmbed(ref.platform, url);
      if (!meta) return { ok: false as const, url, reason: "Couldn't load — check the URL." };
      return { ok: true as const, url, ref, meta };
    }),
  );

  // Skip tracks already in the playlist (existing rows + earlier in this batch).
  const existing = await db.playlistTrack.findMany({
    where: { playlistId },
    select: { trackId: true },
  });
  const inPlaylist = new Set(existing.map((e) => e.trackId));
  const last = await db.playlistTrack.aggregate({ where: { playlistId }, _max: { position: true } });
  let position = (last._max.position ?? -1) + 1;

  const added: AddedTrack[] = [];
  const skipped: { url: string; reason: string }[] = [];

  // Sequential so positions stay deterministic and intra-batch dupes are caught.
  for (const r of resolved) {
    if (!r.ok) {
      skipped.push({ url: r.url, reason: r.reason });
      continue;
    }
    const track = await db.track.upsert({
      where: { platform_platformId: { platform: r.ref.platform, platformId: r.ref.platformId } },
      update: {},
      create: {
        title: r.meta.title!,
        artist: r.meta.author_name || null,
        platform: r.ref.platform,
        platformId: r.ref.platformId,
        url: r.url,
        artworkUrl: r.meta.thumbnail_url || null,
      },
    });
    if (inPlaylist.has(track.id)) {
      skipped.push({ url: r.url, reason: "Already in this playlist." });
      continue;
    }
    const row = await db.playlistTrack.create({
      data: { playlistId, trackId: track.id, position, addedById: user.id },
      select: { id: true },
    });
    inPlaylist.add(track.id);
    position += 1;
    added.push({
      id: row.id,
      title: track.title,
      artist: track.artist ?? "",
      platform: r.ref.platform,
      duration: clockLabel(track.durationSec),
    });
  }

  if (added.length > 0) revalidatePlaylist(playlistId);
  return { ok: true, added, skipped, truncated };
};

// ── Crate ─────────────────────────────────────────────────────────────────────

export const saveToCrate = async (input: { playlistId: string }): Promise<Result> => {
  const parsed = z.object({ playlistId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid playlist.");
  const user = await requireUser();

  const playlist = await db.playlist.findUnique({
    where: { id: parsed.data.playlistId },
    select: { id: true },
  });
  if (!playlist) return fail("Playlist not found.");

  await db.crateItem.upsert({
    where: { userId_playlistId: { userId: user.id, playlistId: playlist.id } },
    update: {},
    create: { userId: user.id, playlistId: playlist.id },
  });
  revalidatePlaylist(playlist.id);
  return { ok: true };
};

export const unsaveFromCrate = async (input: { playlistId: string }): Promise<Result> => {
  const parsed = z.object({ playlistId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid playlist.");
  const user = await requireUser();

  await db.crateItem.deleteMany({
    where: { userId: user.id, playlistId: parsed.data.playlistId },
  });
  revalidatePlaylist(parsed.data.playlistId);
  return { ok: true };
};

// ── Add-to-Crate popover (track → your collections) ───────────────────────────

export type TrackCollection = {
  id: string;
  name: string;
  spineColor: string;
  tracks: string;
  hasTrack: boolean;
};

/** The viewer's own playlists + whether each already contains the track.
 *  A read served via an action so the popover can fetch on open. */
export const getTrackCollections = async (input: {
  trackId: string;
}): Promise<Result<{ collections: TrackCollection[] }>> => {
  const parsed = z.object({ trackId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid track.");
  const user = await requireUser();

  const own = await db.playlist.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { tracks: { select: { trackId: true, track: { select: { durationSec: true } } } } },
  });

  return {
    ok: true,
    collections: own.map((p) => ({
      id: p.id,
      name: p.name,
      spineColor: p.spineColor,
      tracks: itemCountLabel(p.tracks.map((t) => t.track.durationSec)),
      hasTrack: p.tracks.some((t) => t.trackId === parsed.data.trackId),
    })),
  };
};

export const toggleTrackInPlaylist = async (input: {
  playlistId: string;
  trackId: string;
}): Promise<Result<{ added: boolean }>> => {
  const parsed = z.object({ playlistId: id, trackId: id }).safeParse(input);
  if (!parsed.success) return fail("Invalid track.");
  const { playlistId, trackId } = parsed.data;
  const user = await requireUser();
  if (!(await requireOwnPlaylist(playlistId, user.id)))
    return fail("Only the owner can change this playlist.");

  const existing = await db.playlistTrack.findUnique({
    where: { playlistId_trackId: { playlistId, trackId } },
  });
  if (existing) {
    await db.playlistTrack.delete({ where: { id: existing.id } });
    revalidatePlaylist(playlistId);
    return { ok: true, added: false };
  }

  const last = await db.playlistTrack.aggregate({
    where: { playlistId },
    _max: { position: true },
  });
  await db.playlistTrack.create({
    data: {
      playlistId,
      trackId,
      position: (last._max.position ?? -1) + 1,
      addedById: user.id,
    },
  });
  revalidatePlaylist(playlistId);
  return { ok: true, added: true };
};

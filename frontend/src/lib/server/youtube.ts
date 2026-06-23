import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth-server";

// YouTube Data API v3 reads, authorized by the user's Google OAuth token
// (Better Auth refreshes it automatically). `mine=true` playlists + playlistItems
// are ~1 quota unit each and need no API key — the Bearer token is the auth.
// search.list (100 units) is deliberately not used here.

const API = "https://www.googleapis.com/youtube/v3";
const MAX_PAGES = 4; // 50 items/page → ~200-track cap per playlist
const SKIP_TITLES = new Set(["Deleted video", "Private video"]);

/** Typed so the action layer can map causes to friendly inline messages. */
export class YouTubeError extends Error {
  constructor(
    public code: "not_connected" | "expired" | "api",
    message: string,
  ) {
    super(message);
    this.name = "YouTubeError";
  }
}

export type YouTubePlaylist = {
  id: string;
  title: string;
  itemCount: number;
  thumbnailUrl: string | null;
};

export type YouTubeTrack = {
  videoId: string;
  title: string;
  channelTitle: string | null;
  thumbnailUrl: string | null;
};

/** The user's Google access token (auto-refreshed). Throws YouTubeError on miss. */
export const getYouTubeToken = async (userId: string): Promise<string> => {
  try {
    const { accessToken } = await auth.api.getAccessToken({
      body: { providerId: "google", userId },
      headers: await headers(),
    });
    if (!accessToken) throw new YouTubeError("not_connected", "No YouTube access token.");
    return accessToken;
  } catch (err) {
    if (err instanceof YouTubeError) throw err;
    // Better Auth throws when there's no Google account or the refresh fails.
    throw new YouTubeError(
      "not_connected",
      "Couldn't reach your YouTube account — reconnect and try again.",
    );
  }
};

type Thumbnails = { medium?: { url?: string }; default?: { url?: string } };
const pickThumb = (t?: Thumbnails) => t?.medium?.url ?? t?.default?.url ?? null;

const ytFetch = async <T>(token: string, path: string): Promise<T> => {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 401)
    throw new YouTubeError("expired", "Your YouTube session expired — sign out and back in.");
  if (!res.ok) throw new YouTubeError("api", `YouTube API error (${res.status}).`);
  return res.json() as Promise<T>;
};

type PlaylistsResponse = {
  items?: {
    id: string;
    snippet?: { title?: string; thumbnails?: Thumbnails };
    contentDetails?: { itemCount?: number };
  }[];
};

/** The signed-in user's own playlists. */
export const listMyPlaylists = async (token: string): Promise<YouTubePlaylist[]> => {
  const data = await ytFetch<PlaylistsResponse>(
    token,
    "/playlists?part=snippet,contentDetails&mine=true&maxResults=50",
  );
  return (data.items ?? []).map((p) => ({
    id: p.id,
    title: p.snippet?.title ?? "Untitled playlist",
    itemCount: p.contentDetails?.itemCount ?? 0,
    thumbnailUrl: pickThumb(p.snippet?.thumbnails),
  }));
};

type ItemsResponse = {
  nextPageToken?: string;
  items?: {
    snippet?: {
      title?: string;
      videoOwnerChannelTitle?: string;
      thumbnails?: Thumbnails;
      resourceId?: { videoId?: string };
    };
  }[];
};

/** Playable tracks in a playlist (deleted/private items skipped). `truncated`
 *  flags playlists longer than the page cap so the caller can surface it. */
export const listPlaylistItems = async (
  token: string,
  playlistId: string,
): Promise<{ tracks: YouTubeTrack[]; truncated: boolean }> => {
  const tracks: YouTubeTrack[] = [];
  let pageToken: string | undefined;
  let pages = 0;
  let truncated = false;

  do {
    const qs = new URLSearchParams({ part: "snippet", playlistId, maxResults: "50" });
    if (pageToken) qs.set("pageToken", pageToken);
    const data = await ytFetch<ItemsResponse>(token, `/playlistItems?${qs}`);

    for (const item of data.items ?? []) {
      const videoId = item.snippet?.resourceId?.videoId;
      const title = item.snippet?.title;
      if (!videoId || !title || SKIP_TITLES.has(title)) continue;
      tracks.push({
        videoId,
        title,
        channelTitle: item.snippet?.videoOwnerChannelTitle ?? null,
        thumbnailUrl: pickThumb(item.snippet?.thumbnails),
      });
    }

    pageToken = data.nextPageToken;
    pages += 1;
    if (pageToken && pages >= MAX_PAGES) {
      truncated = true;
      break;
    }
  } while (pageToken);

  return { tracks, truncated };
};

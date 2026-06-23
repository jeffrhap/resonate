// SoundCloud has no obtainable API key, so the connection is honor-system: the
// user pastes their profile URL. We only validate the shape — no OAuth, no sync.
// (Track-level oEmbed for pasted track URLs lives in actions/playlists.ts.)

export type SoundCloudProfile = { username: string; profileUrl: string };

/** Accept a soundcloud.com/<username> URL → normalized profile, else null.
 *  Reserved first segments (tracks/sets/discover/…) aren't usernames. */
const RESERVED = new Set([
  "tracks",
  "sets",
  "discover",
  "search",
  "stream",
  "you",
  "pages",
  "upload",
  "settings",
]);

export const validateSoundCloudProfileUrl = (raw: string): SoundCloudProfile | null => {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "soundcloud.com" && host !== "m.soundcloud.com") return null;

  const segments = url.pathname.split("/").filter(Boolean);
  const username = segments[0];
  // A profile is exactly one path segment that isn't a reserved route.
  if (!username || segments.length !== 1 || RESERVED.has(username.toLowerCase())) return null;
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(username)) return null;

  return { username, profileUrl: `https://soundcloud.com/${username}` };
};

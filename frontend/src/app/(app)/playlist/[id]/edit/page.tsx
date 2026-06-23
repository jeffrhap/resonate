import { notFound, redirect } from "next/navigation";
import { PlaylistEditor } from "@/components/playlist-editor";
import { requireUser } from "@/lib/auth-server";
import { getPlaylistById } from "@/lib/dal/playlists";

export default async function PlaylistEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(); // guests → /welcome
  const playlist = await getPlaylistById(id);
  if (!playlist) notFound();
  // Only the owner can edit — everyone else falls back to the read-only view.
  if (playlist.ownerId !== user.id) redirect(`/playlist/${id}`);

  return (
    <PlaylistEditor
      playlistId={playlist.id}
      name={playlist.name}
      description={playlist.description}
      cover={playlist.cover}
      tracks={playlist.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        artist: t.artist,
        platform: t.platform,
        duration: t.duration,
      }))}
    />
  );
}

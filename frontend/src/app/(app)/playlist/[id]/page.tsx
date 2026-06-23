import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PlatformDots } from "@/components/platform-dots";
import { PlaylistActions } from "@/components/playlist-actions";
import { PlayTrackButton, PlayTrackTitle } from "@/components/play-track-button";
import { TrackActions } from "@/components/track-actions";
import { platformBgClass, platformLabel, platformTextClass } from "@/lib/data";
import { getPlaylistById } from "@/lib/dal/playlists";
import { getCratePlaylistIds } from "@/lib/dal/crate";
import { getCurrentUser } from "@/lib/dal/user";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const playlist = await getPlaylistById(id);
  return { title: playlist?.name ?? "Playlist" };
}

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [playlist, viewer] = await Promise.all([getPlaylistById(id), getCurrentUser()]);
  if (!playlist) notFound();

  const savedIds = viewer ? await getCratePlaylistIds(viewer.id) : new Set<string>();
  const { tracks } = playlist;

  return (
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-9">
        <figure className="relative h-[182px] w-full shrink-0 overflow-hidden rounded-xl border border-border lg:size-[280px]">
          <Image
            src={playlist.cover}
            alt={`${playlist.name} cover art`}
            fill
            preload
            sizes="(min-width: 1024px) 280px, 100vw"
            className="object-cover"
          />
        </figure>
        <div className="flex min-w-0 flex-col gap-3.5">
          <p className="font-mono text-[11px] font-semibold tracking-[2px] text-text-tertiary lg:text-accent">
            PLAYLIST
          </p>
          <h1 className="font-poster text-[40px] leading-none lg:text-[76px]">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="max-w-xl text-[15px] leading-[1.45] text-text-secondary">
              {playlist.description}
            </p>
          )}
          <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.8px] text-text-tertiary">
            <Link
              href={`/profile/${playlist.owner.handle}`}
              className="flex items-center gap-1.5 transition-colors hover:text-text-primary"
            >
              <span
                aria-hidden
                className="flex size-[22px] items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: playlist.owner.color }}
              >
                {playlist.owner.initial}
              </span>
              by {playlist.owner.name}
            </Link>
            <span aria-hidden>·</span>
            {playlist.trackCount}
            {playlist.duration && (
              <>
                <span aria-hidden>·</span>
                {playlist.duration}
              </>
            )}
            {playlist.platforms.length > 0 && (
              <>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-1.5">
                  <PlatformDots platforms={playlist.platforms} size={6} />
                  <span className="hidden lg:inline">
                    {playlist.platforms.length} PLATFORMS
                  </span>
                </span>
              </>
            )}
          </p>
        </div>
      </header>

      <PlaylistActions
        playlistId={playlist.id}
        name={playlist.name}
        tracks={tracks}
        isOwner={viewer?.id === playlist.ownerId}
        savedToCrate={savedIds.has(playlist.id)}
        shareMeta={`by ${playlist.owner.name}`}
        sharePlatform={playlist.platforms[0]}
      />

      <section aria-labelledby="tracklist-heading">
        <h2 id="tracklist-heading" className="sr-only">
          Tracklist
        </h2>
        {/* Mobile section head */}
        <div className="flex items-end justify-between pb-3 lg:hidden">
          <p className="font-poster text-[23px] tracking-[0.5px]">TRACKS</p>
          <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
            {tracks.length} · MULTI-PLATFORM
          </p>
        </div>
        {/* Desktop column header */}
        <div className="hidden border-b border-border pb-2.5 font-mono text-[10px] tracking-[1.5px] text-text-tertiary lg:flex lg:items-center lg:gap-4">
          <span className="w-3" aria-hidden />
          <span className="w-6">#</span>
          <span className="flex-1 pl-[52px]">TITLE</span>
          <span className="w-[150px]">ADDED BY</span>
          <span className="w-[150px]">SOURCE</span>
          <span className="w-14 text-right">TIME</span>
          <span className="w-[34px]" aria-hidden />
        </div>
        <ol className="divide-y divide-border border-b border-border">
          {tracks.map((track, i) => (
            <li key={track.id}>
              <article className="flex items-center gap-3 py-3 transition-colors hover:bg-surface lg:gap-4">
                <span aria-hidden className="hidden w-3 lg:block" />
                <span className="hidden w-6 font-mono text-xs text-text-tertiary lg:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <PlayTrackButton tracks={tracks} index={i} />
                <PlayTrackTitle tracks={tracks} index={i} />
                <Link
                  href={`/profile/${track.addedBy.handle}`}
                  className="hidden w-[150px] items-center gap-2 lg:flex"
                >
                  <span
                    aria-hidden
                    className="flex size-[22px] items-center justify-center rounded-full text-[10px] font-bold text-white"
                    style={{ backgroundColor: track.addedBy.color }}
                  >
                    {track.addedBy.initial}
                  </span>
                  <span className="text-xs text-text-secondary transition-colors hover:text-text-primary">
                    {track.addedBy.name}
                  </span>
                </Link>
                <span className="hidden w-[150px] items-center gap-1.5 font-mono text-[11px] tracking-[0.5px] lg:flex">
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${platformBgClass[track.platform]}`}
                  />
                  <span className={platformTextClass[track.platform]}>
                    {platformLabel[track.platform]}
                  </span>
                </span>
                <span className="w-auto shrink-0 font-mono text-[11px] text-text-tertiary lg:w-14 lg:text-right">
                  {track.duration}
                </span>
                <span className="hidden lg:block">
                  <TrackActions
                    title={track.title}
                    subtitle={track.artist}
                    trackId={track.trackId}
                    playlistId={playlist.id}
                    profileHref={`/profile/${playlist.owner.handle}`}
                  />
                </span>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

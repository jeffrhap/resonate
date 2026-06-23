"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Ellipsis,
  EyeOff,
  Flag,
  Link as LinkIcon,
  ListPlus,
  Pause,
  Pencil,
  Play,
  Share2,
  Shuffle,
  Trash2,
} from "lucide-react";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ShareSetModal } from "@/components/share-set-modal";
import { useAuth } from "@/lib/auth";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";
import type { Platform } from "@/lib/data";
import { toPlayableQueue, usePlayback } from "@/lib/playback";
import { deletePlaylist as deletePlaylistAction, saveToCrate, unsaveFromCrate } from "@/app/actions/playlists";

const roundButton =
  "flex items-center justify-center rounded-full border border-border bg-surface-raised text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type PlaylistActionsProps = {
  playlistId: string;
  name: string;
  tracks: Parameters<typeof toPlayableQueue>[0];
  /** Owner sees Edit; everyone else doesn't. */
  isOwner: boolean;
  /** Whether the viewer already saved this playlist (server-computed). */
  savedToCrate: boolean;
  /** Share-modal subject line, e.g. "by Devon Carter". */
  shareMeta?: string;
  sharePlatform?: Platform;
};

export const PlaylistActions = ({
  playlistId,
  name,
  tracks,
  isOwner,
  savedToCrate,
  shareMeta,
  sharePlatform,
}: PlaylistActionsProps) => {
  const router = useRouter();
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saved, setSaved] = useState(savedToCrate);
  const [, startSave] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const { current, playing, playQueue, toggle } = usePlayback();
  const { signedIn, guard } = useAuth();

  const queue = toPlayableQueue(tracks);
  const queueIsActive = current != null && queue.some((t) => t.url === current.url);
  const handlePlay = () => (queueIsActive ? toggle() : playQueue(queue, 0));
  const PlayIcon = queueIsActive && playing ? Pause : Play;

  // Shuffle the playable order and start from the top. next/prev then walk the
  // shuffled order (the playback context has no separate shuffle flag).
  const shufflePlay = () => {
    if (queue.length === 0) return;
    const shuffled = [...queue];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    playQueue(shuffled, 0);
  };

  // Optimistic bookmark toggle; reverts if the action fails.
  const toggleSave = guard(() => {
    const next = !saved;
    setSaved(next);
    startSave(async () => {
      const result = next
        ? await saveToCrate({ playlistId })
        : await unsaveFromCrate({ playlistId });
      if (!result.ok) setSaved(!next);
    });
  });

  const deletePlaylist = () =>
    startDeleting(async () => {
      const result = await deletePlaylistAction({ playlistId });
      if (result.ok) {
        setConfirmOpen(false);
        router.push("/crate");
      }
    });

  const moreGroup: MenuItem[] = [
    ...(isOwner
      ? [{ icon: Pencil, label: "Edit playlist", href: `/playlist/${playlistId}/edit` }]
      : []),
    { icon: ListPlus, label: "Add to queue", onSelect: guard(() => {}) },
    {
      icon: LinkIcon,
      label: "Copy link",
      onSelect: () =>
        navigator.clipboard?.writeText(`${window.location.origin}/playlist/${playlistId}`),
    },
    ...(signedIn ? [{ icon: EyeOff, label: "Hide from feed" }] : []),
  ];

  const dangerGroup: MenuItem[] = [
    ...(isOwner
      ? [{ icon: Trash2, label: "Delete playlist", destructive: true, onSelect: () => setConfirmOpen(true) }]
      : []),
    { icon: Flag, label: "Report", destructive: true, onSelect: guard(() => {}) },
  ];

  const moreMenu = (
    <ActionMenu
      label={`More actions for ${name}`}
      triggerClassName={`${roundButton} size-11`}
      trigger={<Ellipsis size={18} aria-hidden />}
      groups={[moreGroup, dangerGroup]}
    />
  );

  return (
    <div className="relative">
      {/* Desktop action row */}
      <div className="hidden items-center gap-3.5 lg:flex">
        {LIVE_SESSIONS_ENABLED && (
          <ButtonLink href="/session/host">
            <span aria-hidden className="size-[7px] rounded-full bg-white" />
            GO LIVE WITH THIS
          </ButtonLink>
        )}
        <button
          type="button"
          aria-label={queueIsActive && playing ? "Pause" : "Play"}
          onClick={handlePlay}
          className="flex size-[52px] items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <PlayIcon size={20} fill="currentColor" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Shuffle"
          onClick={shufflePlay}
          className={`${roundButton} size-11`}
        >
          <Shuffle size={17} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={saved ? "Remove from Crate" : "Save to Crate"}
          aria-pressed={saved}
          onClick={toggleSave}
          className={`${roundButton} size-11 ${saved ? "text-accent hover:text-accent" : ""}`}
        >
          <Bookmark size={17} aria-hidden fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          aria-label="Share"
          onClick={guard(() => setShareOpen(true))}
          className={`${roundButton} size-11`}
        >
          <Share2 size={17} aria-hidden />
        </button>
        {moreMenu}
      </div>

      {/* Mobile action stack */}
      <div className="flex flex-col gap-3 lg:hidden">
        {LIVE_SESSIONS_ENABLED && (
          <ButtonLink href="/session/host" className="w-full">
            <span aria-hidden className="size-[7px] rounded-full bg-white" />
            GO LIVE WITH THIS
          </ButtonLink>
        )}
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { label: "PLAY", Icon: PlayIcon, onClick: handlePlay },
              { label: "SHUFFLE", Icon: Shuffle, onClick: shufflePlay },
              { label: saved ? "SAVED" : "ADD", Icon: Bookmark, onClick: toggleSave },
              { label: "SHARE", Icon: Share2, onClick: guard(() => setShareOpen(true)) },
            ] as const
          ).map(({ label, Icon, ...rest }) => (
            <button
              key={label}
              type="button"
              onClick={"onClick" in rest ? rest.onClick : undefined}
              className="flex flex-col items-center gap-1.5 rounded-[7px] border border-border bg-surface py-2.5 font-mono text-[9.5px] font-medium tracking-[0.8px] text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Icon
                size={16}
                aria-hidden
                fill={label === "SAVED" ? "currentColor" : "none"}
              />
              {label}
            </button>
          ))}
        </div>
      </div>

      <ShareSetModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        subject={{ playlistId, title: name, meta: shareMeta, platform: sharePlatform }}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={deletePlaylist}
        loading={deleting}
        title="Delete playlist?"
        subtitle={`${name.toUpperCase()} — ${tracks.length} TRACKS`}
        body="This permanently removes the playlist for everyone it's shared with. Saved tracks stay in your Crate."
        confirmLabel="DELETE PLAYLIST"
      />
    </div>
  );
};

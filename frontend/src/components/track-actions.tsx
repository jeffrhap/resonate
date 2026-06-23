"use client";

import { useState, useTransition } from "react";
import {
  Bookmark,
  Ellipsis,
  EyeOff,
  Flag,
  Link,
  ListPlus,
  Share2,
  User,
} from "lucide-react";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { AddToCrate } from "@/components/add-to-crate";
import { ShareSetModal } from "@/components/share-set-modal";
import { useAuth } from "@/lib/auth";
import { saveToCrate, unsaveFromCrate } from "@/app/actions/playlists";

type TrackActionsProps = {
  title: string;
  subtitle?: string;
  /** Track context (playlist rows): Save opens the add-to-collections popover. */
  trackId?: string;
  /** Playlist context (feed rows): Save toggles the playlist in the crate.
   *  Also the share target — sharing always shares the containing playlist. */
  playlistId?: string;
  savedToCrate?: boolean;
  /** "Go to artist" target — omitted when there's no profile to link. */
  profileHref?: string;
};

// The ⋯ overflow menu on feed rows — Overflow Menu overlay in design.pen.
export const TrackActions = ({
  title,
  subtitle,
  trackId,
  playlistId,
  savedToCrate = false,
  profileHref,
}: TrackActionsProps) => {
  const [shareOpen, setShareOpen] = useState(false);
  const [crateOpen, setCrateOpen] = useState(false);
  const [saved, setSaved] = useState(savedToCrate);
  const [, startSave] = useTransition();
  const { signedIn, guard } = useAuth();

  // Playlist rows: optimistic crate toggle. Track rows: open the popover.
  const onSave = guard(() => {
    if (trackId) {
      setCrateOpen(true);
      return;
    }
    if (!playlistId) return;
    const next = !saved;
    setSaved(next);
    startSave(async () => {
      const result = next
        ? await saveToCrate({ playlistId })
        : await unsaveFromCrate({ playlistId });
      if (!result.ok) setSaved(!next);
    });
  });

  const primaryGroup: MenuItem[] = [
    ...(playlistId
      ? [{ icon: Share2, label: "Share", onSelect: guard(() => setShareOpen(true)) }]
      : []),
    {
      icon: Bookmark,
      label: playlistId && saved ? "Remove from Crate" : "Save to Crate",
      onSelect: onSave,
    },
    { icon: ListPlus, label: "Add to queue", onSelect: guard(() => {}) },
    {
      icon: Link,
      label: "Copy link",
      onSelect: () =>
        navigator.clipboard?.writeText(
          playlistId
            ? `${window.location.origin}/playlist/${playlistId}`
            : `resonate.fm/${title}`,
        ),
    },
    ...(profileHref ? [{ icon: User, label: "Go to artist", href: profileHref }] : []),
    // Hide from feed only makes sense with a personal feed — drop it signed out.
    ...(signedIn ? [{ icon: EyeOff, label: "Hide from feed" }] : []),
  ];

  return (
    <div className="relative">
      <ActionMenu
        label={`More actions for ${title}`}
        triggerClassName="flex size-[34px] shrink-0 items-center justify-center rounded-[7px] border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary"
        trigger={<Ellipsis size={16} aria-hidden />}
        header={
          <div className="flex flex-col gap-0.5">
            <p className="text-[15px] font-semibold text-text-primary">{title}</p>
            {subtitle && (
              <p className="font-mono text-[11px] text-text-tertiary">{subtitle}</p>
            )}
          </div>
        }
        groups={[
          primaryGroup,
          [{ icon: Flag, label: "Report", destructive: true, onSelect: guard(() => {}) }],
        ]}
      />
      {playlistId && (
        <ShareSetModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          subject={{ playlistId, title, meta: subtitle }}
        />
      )}
      {trackId && (
        <AddToCrate open={crateOpen} onClose={() => setCrateOpen(false)} trackId={trackId} />
      )}
    </div>
  );
};

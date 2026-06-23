"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Camera, Globe, GripVertical, Music, Plus, Shuffle, Trash2, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { platformBgClass, platformLabel, platformTextClass, type Platform } from "@/lib/data";
import {
  addTracksByUrls,
  deletePlaylist as deletePlaylistAction,
  removeTrack as removeTrackAction,
  renamePlaylist,
  reorderTracks,
} from "@/app/actions/playlists";

export type EditorTrack = {
  id: string; // PlaylistTrack id
  title: string;
  artist: string;
  platform: Platform;
  duration: string;
};

export type PlaylistEditorProps = {
  playlistId: string;
  name: string;
  description: string;
  cover: string;
  tracks: EditorTrack[];
};

export const PlaylistEditor = ({
  playlistId,
  name,
  description,
  cover,
  tracks: initialTracks,
}: PlaylistEditorProps) => {
  const router = useRouter();
  const viewHref = `/playlist/${playlistId}`;
  const [title, setTitle] = useState(name);
  const [desc, setDesc] = useState(description);
  const [tracks, setTracks] = useState(initialTracks);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [addUrl, setAddUrl] = useState<string | null>(null); // null = input hidden
  const [addError, setAddError] = useState<string | null>(null);
  const [addSummary, setAddSummary] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const [adding, startAdding] = useTransition();
  const [mutating, startMutation] = useTransition();

  const save = () =>
    startSaving(async () => {
      const result = await renamePlaylist({
        playlistId,
        name: title.trim(),
        description: desc.trim() || undefined,
      });
      if (result.ok) router.push(viewHref);
    });

  const deletePlaylist = () =>
    startDeleting(async () => {
      const result = await deletePlaylistAction({ playlistId });
      if (result.ok) {
        setConfirmOpen(false);
        router.push("/crate");
      }
    });

  // Optimistic removal — restore the row if the server rejects it.
  const removeTrack = (track: EditorTrack, index: number) => {
    setTracks((prev) => prev.filter((t) => t.id !== track.id));
    startMutation(async () => {
      const result = await removeTrackAction({ playlistTrackId: track.id });
      if (!result.ok) {
        setTracks((prev) => {
          const next = [...prev];
          next.splice(index, 0, track);
          return next;
        });
      }
    });
  };

  // Live reorder: as the dragged row enters another, splice it into that slot.
  const handleDragEnter = (i: number) => () => {
    if (dragIndex === null || dragIndex === i) return;
    setTracks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(i, 0, moved);
      return next;
    });
    setDragIndex(i);
  };

  // Persist the new order once the drag ends. `tracks` is current here: every
  // dragEnter's reorder has committed by the time the dragend event fires.
  const handleDragEnd = () => {
    setDragIndex(null);
    startMutation(async () => {
      await reorderTracks({ playlistId, orderedIds: tracks.map((t) => t.id) });
    });
  };

  // Fisher–Yates shuffle, then persist the new order like a drag does.
  const shuffle = () => {
    const next = [...tracks];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setTracks(next);
    startMutation(async () => {
      await reorderTracks({ playlistId, orderedIds: next.map((t) => t.id) });
    });
  };

  const addTracks = () =>
    startAdding(async () => {
      setAddError(null);
      setAddSummary(null);
      const result = await addTracksByUrls({ playlistId, urls: (addUrl ?? "").trim() });
      if (!result.ok) {
        setAddError(result.error);
        return;
      }
      if (result.added.length > 0) {
        setTracks((prev) => [...prev, ...result.added]);
        setAddUrl(""); // clear on success, keep the panel open for more
      }
      // Nothing landed → surface why; otherwise a neutral summary of the batch.
      if (result.added.length === 0) {
        setAddError(result.skipped[0]?.reason ?? "No tracks could be added from that paste.");
        return;
      }
      const parts = [`Added ${result.added.length} track${result.added.length === 1 ? "" : "s"}`];
      if (result.skipped.length > 0) parts.push(`${result.skipped.length} skipped`);
      if (result.truncated) parts.push("only first 50 processed");
      setAddSummary(parts.join(" · "));
    });

  const deleteButton = (className = "") => (
    <button
      type="button"
      onClick={() => setConfirmOpen(true)}
      className={`inline-flex items-center justify-center gap-2 rounded-[2px] border border-error px-[18px] py-[11px] font-mono text-xs font-medium tracking-[1px] text-error transition-colors hover:bg-error-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error ${className}`.trim()}
    >
      <Trash2 size={13} aria-hidden />
      <span className="lg:hidden">DELETE PLAYLIST</span>
      <span className="hidden lg:inline">DELETE</span>
    </button>
  );

  return (
    <div className="flex flex-col">
      {/* Desktop edit bar */}
      <div className="hidden items-center justify-between border-b border-border px-14 py-4 lg:flex">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-bold">Edit playlist</h1>
          <p className="font-mono text-[11px] text-text-tertiary">
            Reorder, rename, and add tracks from any platform
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {deleteButton()}
          <ButtonLink href={viewHref} variant="secondary">
            CANCEL
          </ButtonLink>
          <Button loading={saving} disabled={!title.trim()} onClick={save}>
            SAVE
          </Button>
        </div>
      </div>

      {/* Mobile edit bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-[18px] py-3.5 lg:hidden">
        <Link
          href={viewHref}
          className="font-mono text-xs font-medium tracking-[0.8px] text-text-secondary transition-colors hover:text-text-primary"
        >
          Cancel
        </Link>
        <h1 className="text-[15px] font-semibold">Edit playlist</h1>
        <button
          type="button"
          onClick={save}
          disabled={saving || !title.trim()}
          className="font-mono text-xs font-semibold tracking-[0.8px] text-accent disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>

      <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-9">
          <button
            type="button"
            className="group relative h-[160px] w-full shrink-0 overflow-hidden rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:size-60"
          >
            <Image
              src={cover}
              alt={`${title} cover art`}
              fill
              sizes="(min-width: 1024px) 240px, 100vw"
              className="object-cover"
            />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 font-mono text-[11px] tracking-[1px] text-white transition-opacity group-hover:opacity-100 lg:opacity-0">
              <Camera size={20} aria-hidden />
              Change cover
            </span>
          </button>

          <div className="flex min-w-0 flex-1 flex-col gap-[18px]">
            <Field
              label="Title"
              id="playlist-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="hidden flex-col gap-2 lg:flex">
              <label
                htmlFor="playlist-description"
                className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary uppercase"
              >
                Description
              </label>
              <textarea
                id="playlist-description"
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full resize-none rounded-lg border border-border bg-surface px-3.5 py-[11px] text-sm text-text-primary outline-none transition-colors focus:border-accent focus:ring-[3px] focus:ring-accent-soft"
              />
            </div>
            <div className="flex flex-col gap-2.5">
              <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">
                VISIBILITY
              </p>
              {/* Playlists have no visibility column yet — everything is public.
                  Show that honestly instead of a selector that doesn't persist. */}
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.5px] text-text-secondary">
                <Globe size={13} aria-hidden />
                Public — anyone with the link can view this set
              </p>
            </div>
          </div>
        </div>

        <section aria-labelledby="edit-tracks-heading" className="flex flex-col gap-3.5">
          <div className="flex items-end justify-between">
            <h2 id="edit-tracks-heading" className="font-mono text-[13px] font-semibold tracking-[2px]">
              TRACKS · {tracks.length}
            </h2>
            <div className="flex items-center gap-3">
              <p className="hidden font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary sm:block">
                DRAG TO REORDER
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={shuffle}
                disabled={tracks.length < 2 || mutating}
              >
                <Shuffle size={13} aria-hidden />
                SHUFFLE
              </Button>
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {tracks.map((track, i) => (
              <li
                key={track.id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(i);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(i));
                }}
                onDragEnter={handleDragEnter(i)}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={handleDragEnd}
                className={`flex select-none items-center gap-3 rounded-[10px] border border-border bg-surface px-3 py-2.5 transition-opacity lg:gap-4 ${dragIndex === i ? "opacity-50" : ""}`}
              >
                <span aria-hidden className="cursor-grab text-text-tertiary active:cursor-grabbing">
                  <GripVertical size={16} />
                </span>
                <span
                  aria-hidden
                  className={`flex size-9 shrink-0 items-center justify-center rounded-[7px] text-bg lg:size-10 ${platformBgClass[track.platform]}`}
                >
                  <Music size={15} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate text-sm font-semibold">{track.title}</p>
                  <p className="font-mono text-[10.5px] tracking-[0.5px] text-text-tertiary">
                    {track.artist}
                  </p>
                </div>
                <span className="hidden w-[150px] items-center gap-1.5 font-mono text-[11px] tracking-[0.5px] lg:flex">
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${platformBgClass[track.platform]}`}
                  />
                  <span className={platformTextClass[track.platform]}>
                    {platformLabel[track.platform]}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`size-1.5 shrink-0 rounded-full lg:hidden ${platformBgClass[track.platform]}`}
                />
                <span className="hidden w-12 text-right font-mono text-[11px] text-text-tertiary lg:block">
                  {track.duration}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${track.title}`}
                  onClick={() => removeTrack(track, i)}
                  className="shrink-0 text-text-tertiary transition-colors hover:text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <X size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>

          {addUrl === null ? (
            <button
              type="button"
              onClick={() => setAddUrl("")}
              className="flex w-full items-center justify-center gap-2.5 rounded-[10px] border border-accent bg-accent-soft py-3.5 font-mono text-xs font-semibold tracking-[1px] text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Plus size={15} aria-hidden />
              <span className="lg:hidden">Add tracks</span>
              <span className="hidden lg:inline">Add tracks from SoundCloud or YouTube</span>
            </button>
          ) : (
            <div className="flex flex-col gap-2.5 rounded-[10px] border border-accent bg-accent-soft p-3">
              <label
                htmlFor="add-track-urls"
                className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary uppercase"
              >
                Track URLs
              </label>
              <textarea
                id="add-track-urls"
                rows={3}
                value={addUrl}
                placeholder="Paste one or more SoundCloud / YouTube URLs — one per line"
                aria-invalid={addError ? true : undefined}
                onChange={(e) => {
                  setAddUrl(e.target.value);
                  setAddError(null);
                  setAddSummary(null);
                }}
                className={`w-full resize-y rounded-lg border bg-surface px-3.5 py-[11px] text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary ${
                  addError
                    ? "border-error focus:ring-[3px] focus:ring-error-soft"
                    : "border-border focus:border-accent focus:ring-[3px] focus:ring-accent-soft"
                }`}
              />
              {addError && (
                <p className="font-mono text-[10.5px] font-medium tracking-[0.3px] text-error">
                  {addError}
                </p>
              )}
              {addSummary && !addError && (
                <p className="font-mono text-[10.5px] tracking-[0.5px] text-text-secondary">
                  {addSummary}
                </p>
              )}
              <div className="flex items-center gap-2">
                <Button loading={adding} disabled={!addUrl.trim()} onClick={addTracks}>
                  <Plus size={13} aria-hidden />
                  ADD
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setAddUrl(null);
                    setAddError(null);
                    setAddSummary(null);
                  }}
                >
                  CANCEL
                </Button>
              </div>
            </div>
          )}
        </section>

        <div className="lg:hidden">{deleteButton("w-full")}</div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={deletePlaylist}
        loading={deleting}
        title="Delete playlist?"
        subtitle={`${title.toUpperCase()} — ${tracks.length} TRACKS`}
        body="This permanently removes the playlist for everyone it's shared with. Saved tracks stay in your Crate."
        confirmLabel="DELETE PLAYLIST"
      />
    </div>
  );
};

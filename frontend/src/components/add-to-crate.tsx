"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@/components/ui/check-circle";
import {
  getTrackCollections,
  toggleTrackInPlaylist,
  type TrackCollection,
} from "@/app/actions/playlists";

// ADD TO CRATE overlay — desktop: popover anchored to the trigger (render
// inside a `relative` wrapper); mobile: bottom sheet. Lists the viewer's own
// collections (fetched on open) and toggles the given track in/out of each.
export const AddToCrate = ({
  open,
  onClose,
  trackId,
}: {
  open: boolean;
  onClose: () => void;
  trackId: string;
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  // Keyed by trackId so a popover reopened on a different track shows loading
  // instead of the previous track's toggles (no sync setState in the effect).
  const [data, setData] = useState<{ trackId: string; list: TrackCollection[] } | null>(null);
  const [, startToggle] = useTransition();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getTrackCollections({ trackId }).then((result) => {
      if (!cancelled && result.ok) setData({ trackId, list: result.collections });
    });
    return () => {
      cancelled = true;
    };
  }, [open, trackId]);

  const collections = data?.trackId === trackId ? data.list : null;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Optimistic flip; the server re-checks ownership and membership.
  const flip = (playlistId: string) =>
    setData((prev) =>
      prev && {
        ...prev,
        list: prev.list.map((c) =>
          c.id === playlistId ? { ...c, hasTrack: !c.hasTrack } : c,
        ),
      },
    );

  const toggle = (playlistId: string) => {
    flip(playlistId);
    startToggle(async () => {
      const result = await toggleTrackInPlaylist({ playlistId, trackId });
      if (!result.ok) flip(playlistId);
    });
  };

  const content = (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
        <h2 className="text-[15px] font-bold text-text-primary">Add to Crate</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="shrink-0 text-text-tertiary transition-colors hover:text-text-primary"
        >
          <X size={16} />
        </button>
      </div>
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-hover"
      >
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-accent"
        >
          <Plus size={16} />
        </span>
        <span className="text-sm font-semibold text-accent">New collection</span>
      </button>
      <ul className="border-t border-border py-1">
        {collections === null && (
          <li className="px-4 py-3 font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            LOADING COLLECTIONS…
          </li>
        )}
        {collections?.length === 0 && (
          <li className="px-4 py-3 font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NO COLLECTIONS YET — CREATE ONE IN YOUR CRATE.
          </li>
        )}
        {collections?.map((collection) => (
          <li key={collection.id}>
            <button
              type="button"
              aria-pressed={collection.hasTrack}
              onClick={() => toggle(collection.id)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                collection.hasTrack ? "bg-surface-hover" : "hover:bg-surface-hover"
              }`}
            >
              <span
                aria-hidden
                className="h-9 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: collection.spineColor }}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-semibold text-text-primary">
                  {collection.name}
                </span>
                <span className="font-mono text-[10.5px] tracking-[0.8px] text-text-tertiary">
                  {collection.tracks}
                </span>
              </span>
              <CheckCircle checked={collection.hasTrack} fallback="plus" />
            </button>
          </li>
        ))}
      </ul>
      <div className="border-t border-border p-3">
        <Button onClick={onClose} className="w-full">
          DONE
        </Button>
      </div>
    </>
  );

  return (
    <div ref={panelRef}>
      {/* Desktop popover */}
      <div className="absolute top-[calc(100%+10px)] right-0 z-[60] hidden w-[360px] rounded-xl border border-border bg-surface-raised shadow-[0_16px_32px_rgba(0,0,0,0.4)] lg:block">
        {content}
      </div>

      {/* Mobile bottom sheet */}
      <div className="fixed inset-0 z-[60] lg:hidden">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute inset-0 cursor-default bg-black/50"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[20px] border-t border-border bg-surface-raised pb-[max(10px,env(safe-area-inset-bottom))]">
          <div aria-hidden className="flex justify-center pt-2.5 pb-1">
            <span className="h-1 w-10 rounded-full bg-border" />
          </div>
          {content}
        </div>
      </div>
    </div>
  );
};

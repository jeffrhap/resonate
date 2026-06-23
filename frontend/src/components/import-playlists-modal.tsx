"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@/components/ui/check-circle";
import { Dialog } from "@/components/ui/dialog";
import {
  getImportablePlaylists,
  importPlaylists,
  type ImportResult,
} from "@/app/actions/import";
import type { YouTubePlaylist } from "@/lib/server/youtube";

// Import real YouTube playlists. Opens → fetch the user's `mine=true` playlists
// → pick → import (sequential server action) → honest per-playlist result summary.
export const ImportPlaylistsModal = ({ platformName }: { platformName: string }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"pick" | "importing" | "done">("pick");

  const [playlists, setPlaylists] = useState<YouTubePlaylist[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selected, setSelected] = useState<string[]>([]);
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const openModal = async () => {
    setOpen(true);
    setPhase("pick");
    setSelected([]);
    setResults(null);
    setImportError(null);
    setLoadError(null);
    setLoading(true);
    const res = await getImportablePlaylists();
    setLoading(false);
    if (!res.ok) {
      setLoadError(res.error);
      return;
    }
    setPlaylists(res.playlists);
  };

  const close = () => {
    setOpen(false);
    // If anything was imported, refresh so the new playlists show up.
    if (results) router.refresh();
  };

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));

  const runImport = () => {
    setPhase("importing");
    setImportError(null);
    startTransition(async () => {
      const res = await importPlaylists({ playlistIds: selected });
      if (!res.ok) {
        setImportError(res.error);
        setPhase("pick");
        return;
      }
      setResults(res.results);
      setPhase("done");
    });
  };

  const subtitle =
    phase === "done"
      ? "Imported into your Crate — tracks keep their source links."
      : phase === "importing"
        ? "Importing — this can take a moment for long playlists."
        : `${selected.length} selected — tracks keep their YouTube source links`;

  return (
    <>
      <Button variant="secondary" size="sm" onClick={openModal}>
        <Download size={12} aria-hidden />
        IMPORT PLAYLISTS
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title={`Import from ${platformName}`}
        subtitle={subtitle}
        footer={
          phase === "done" ? (
            <Button onClick={close}>DONE</Button>
          ) : (
            <>
              <Button
                loading={pending}
                disabled={selected.length === 0 || loading || Boolean(loadError)}
                onClick={runImport}
                className="lg:order-2"
              >
                <Download size={13} aria-hidden />
                IMPORT {selected.length} PLAYLIST{selected.length === 1 ? "" : "S"}
              </Button>
              <Button variant="secondary" onClick={close} className="lg:order-1">
                CANCEL
              </Button>
            </>
          )
        }
      >
        {phase === "done" && results ? (
          <ul className="flex flex-col gap-2">
            {results.map((r) => (
              <li
                key={r.name}
                className="flex items-center gap-3 rounded-[10px] border border-border bg-surface p-3.5"
              >
                <span
                  aria-hidden
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                    r.skipped > 0 ? "bg-warning-soft" : "bg-success-soft"
                  }`}
                >
                  {r.skipped > 0 ? (
                    <TriangleAlert size={15} className="text-warning" />
                  ) : (
                    <Check size={15} className="text-success" />
                  )}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate text-[13px] font-semibold text-text-primary">{r.name}</p>
                  <p className="font-mono text-[10.5px] text-text-tertiary">
                    {r.added} track{r.added === 1 ? "" : "s"} added
                    {r.skipped > 0 ? ` · ${r.skipped} couldn't be matched` : ""}
                    {r.truncated ? " · capped at 200" : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : phase === "importing" ? (
          <p className="py-6 text-center font-mono text-[11px] tracking-[0.5px] text-text-secondary">
            Importing {selected.length} playlist{selected.length === 1 ? "" : "s"}…
          </p>
        ) : loading ? (
          <p className="py-6 text-center font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
            Loading your {platformName} playlists…
          </p>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <TriangleAlert size={20} className="text-warning" aria-hidden />
            <p className="text-[13px] text-text-secondary">{loadError}</p>
          </div>
        ) : playlists && playlists.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {importError && (
              <li className="rounded-[10px] bg-error-soft px-3 py-2 text-[12px] text-error">
                {importError}
              </li>
            )}
            {playlists.map((playlist) => {
              const isSelected = selected.includes(playlist.id);
              return (
                <li key={playlist.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggle(playlist.id)}
                    className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isSelected
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface hover:bg-surface-hover"
                    }`}
                  >
                    {playlist.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={playlist.thumbnailUrl}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <span aria-hidden className="h-9 w-1.5 shrink-0 rounded-full bg-error" />
                    )}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-text-primary">
                        {playlist.title}
                      </span>
                      <span className="font-mono text-[10.5px] tracking-[0.5px] text-text-tertiary">
                        {playlist.itemCount} track{playlist.itemCount === 1 ? "" : "s"}
                      </span>
                    </span>
                    <CheckCircle checked={isSelected} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
            No playlists found on your {platformName} account.
          </p>
        )}
      </Dialog>
    </>
  );
};

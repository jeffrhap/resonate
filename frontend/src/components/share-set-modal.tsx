"use client";

import { useEffect, useState, useTransition } from "react";
import { AudioLines, Check, Copy, Link as LinkIcon, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@/components/ui/check-circle";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { platformBgClass, platformLabel, type Platform } from "@/lib/data";
import {
  getShareableFriends,
  sharePlaylist,
  type ShareableFriend,
} from "@/app/actions/social";

export type ShareSubject = {
  playlistId: string;
  title: string;
  meta?: string; // "by Devon Carter" / "Devon Carter · 12 TRACKS"
  platform?: Platform;
};

// SHARE SET overlay — pick friends, add a message, send (or copy the link).
// Friends load on first open via getShareableFriends (accepted connections).
export const ShareSetModal = ({
  open,
  onClose,
  subject,
}: {
  open: boolean;
  onClose: () => void;
  subject: ShareSubject;
}) => {
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState<ShareableFriend[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sentCount, setSentCount] = useState<number | null>(null);
  const [sending, startSending] = useTransition();

  useEffect(() => {
    if (!open || friends !== null) return;
    let cancelled = false;
    void getShareableFriends().then((result) => {
      if (cancelled) return;
      if (result.ok) setFriends(result.friends);
      else setError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, [open, friends]);

  const visibleFriends = (friends ?? []).filter((f) =>
    `${f.name} ${f.handle}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id],
    );

  const copyLink = () => {
    navigator.clipboard?.writeText(
      `${window.location.origin}/playlist/${subject.playlistId}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const send = () => {
    setError(null);
    startSending(async () => {
      const result = await sharePlaylist({
        playlistId: subject.playlistId,
        userIds: selected,
        message: message.trim() || undefined,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSentCount(result.count);
      setSelected([]);
      setMessage("");
      onClose();
    });
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title="Share this set"
        footer={
          <>
            <Button
              loading={sending}
              disabled={selected.length === 0}
              onClick={send}
              className="lg:order-2"
            >
              <Send size={13} aria-hidden />
              SEND
            </Button>
            <Button variant="secondary" onClick={onClose} className="lg:order-1">
              CANCEL
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-[18px]">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className={`flex size-11 shrink-0 items-center justify-center rounded-[7px] text-bg ${
                subject.platform ? platformBgClass[subject.platform] : "bg-accent"
              }`}
            >
              <AudioLines size={20} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-sm font-semibold text-text-primary">{subject.title}</p>
              {subject.meta && (
                <p className="font-mono text-[11px] text-text-tertiary">{subject.meta}</p>
              )}
            </div>
            {subject.platform && (
              <span className="rounded-[2px] border border-border px-2 py-1 font-mono text-[10px] tracking-[1px] text-text-secondary">
                {platformLabel[subject.platform]}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">
                SHARE WITH FRIENDS
              </p>
              <p className="font-mono text-[10.5px] tracking-[1px] text-accent">
                {selected.length} SELECTED
              </p>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-[9px] transition-colors focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-soft">
              <Search size={15} aria-hidden className="shrink-0 text-text-tertiary" />
              <label htmlFor="share-search" className="sr-only">
                Search friends
              </label>
              <input
                id="share-search"
                type="search"
                placeholder="Search friends"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
              />
            </div>
            {friends !== null && visibleFriends.length === 0 ? (
              <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
                {friends.length === 0
                  ? "NO FRIENDS YET — CONFIRM A FOLLOW FIRST."
                  : "NO ONE FOUND."}
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {visibleFriends.map((friend) => {
                  const isSelected = selected.includes(friend.id);
                  return (
                    <li key={friend.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggle(friend.id)}
                        className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          isSelected
                            ? "border-accent bg-accent-soft"
                            : "border-border bg-surface hover:bg-surface-hover"
                        }`}
                      >
                        <span
                          aria-hidden
                          className="flex size-9 shrink-0 items-center justify-center rounded-[7px] text-sm font-bold text-white"
                          style={{ backgroundColor: friend.color }}
                        >
                          {friend.initial}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold text-text-primary">
                            {friend.name}
                          </span>
                          <span className="font-mono text-[10.5px] text-text-tertiary">
                            {friend.handle}
                          </span>
                        </span>
                        <CheckCircle checked={isSelected} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="share-message"
              className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary"
            >
              MESSAGE
            </label>
            <textarea
              id="share-message"
              rows={2}
              placeholder="Add a message…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-none rounded-lg border border-border bg-surface px-3.5 py-[11px] text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary focus:border-accent focus:ring-[3px] focus:ring-accent-soft"
            />
          </div>

          {error && (
            <p role="alert" className="font-mono text-[11px] tracking-[0.5px] text-error">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
            <p className="flex min-w-0 items-center gap-2 font-mono text-xs text-text-secondary">
              <LinkIcon size={14} aria-hidden className="shrink-0 text-text-tertiary" />
              <span className="truncate">/playlist/{subject.playlistId}</span>
            </p>
            <Button size="sm" variant="secondary" onClick={copyLink}>
              {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
              {copied ? "COPIED" : "COPY"}
            </Button>
          </div>
        </div>
      </Dialog>

      {sentCount !== null && (
        <Toast
          variant="success"
          title={`Shared with ${sentCount} friend${sentCount === 1 ? "" : "s"}`}
          sub="They'll see it in their notifications."
          onDismiss={() => setSentCount(null)}
        />
      )}
    </>
  );
};

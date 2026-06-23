"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Bell, Radio, Share2, Sparkles, X } from "lucide-react";
import type { NotificationView } from "@/lib/dal/notifications";
import { markAllNotificationsRead } from "@/app/actions/notifications";

// Bell dropdown — design.pen · NOTIFICATIONS (DESKTOP — BELL DROPDOWN /
// MOBILE — TOP SHEET PANEL). Recent activity grouped NEW/EARLIER with a
// "View all activity" footer into /notifications. Same dismiss machinery as
// ActionMenu (outside pointerdown + Escape).

/** "12M AGO" → "12m"; "JUST NOW" → "now" — the dropdown's compact stamps. */
const shortTime = (time: string) =>
  time === "JUST NOW" ? "now" : time.replace(" AGO", "").toLowerCase();

/** "TUNE IN" → "Tune in" — chips use sentence case in the dropdown. */
const chipLabel = (label: string) =>
  label.charAt(0) + label.slice(1).toLowerCase();

const CtxIcon = ({ item }: { item: NotificationView }) => {
  if (item.kind === "live")
    return (
      <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Radio size={18} aria-hidden />
      </span>
    );
  if (item.system)
    return (
      <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-brand-purple/15 text-brand-purple">
        <Sparkles size={18} aria-hidden />
      </span>
    );
  if (item.kind === "shares")
    return (
      <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Share2 size={18} aria-hidden />
      </span>
    );
  return (
    <span
      aria-hidden
      className="flex size-[38px] shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
      style={{ backgroundColor: item.color }}
    >
      {item.initial}
    </span>
  );
};

const Row = ({
  item,
  read,
  onNavigate,
}: {
  item: NotificationView;
  read: boolean;
  onNavigate: () => void;
}) => (
  <div
    className={`flex items-center gap-[11px] rounded-[10px] p-2.5 ${
      read ? "" : "bg-accent-soft"
    }`}
  >
    <span aria-hidden className="flex size-1.5 shrink-0 items-center justify-center">
      {!read && <span className="size-1.5 rounded-full bg-accent" />}
    </span>
    {item.actorHandle ? (
      <Link
        href={`/profile/${item.actorHandle}`}
        onClick={onNavigate}
        aria-label={`${item.actor}'s profile`}
        className="shrink-0 transition-opacity hover:opacity-90"
      >
        <CtxIcon item={item} />
      </Link>
    ) : (
      <CtxIcon item={item} />
    )}
    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
      <p className="truncate text-sm leading-tight text-text-secondary">
        {item.actor &&
          (item.actorHandle ? (
            <Link
              href={`/profile/${item.actorHandle}`}
              onClick={onNavigate}
              className="font-semibold text-text-primary hover:underline"
            >
              {item.actor}
            </Link>
          ) : (
            <span className="font-semibold text-text-primary">{item.actor}</span>
          ))}
        {item.actor && " "}
        {item.message}
      </p>
      <p className="font-mono text-[11px] text-text-tertiary">{shortTime(item.time)}</p>
    </div>
    {item.action && (
      <Link
        href={item.action.href}
        onClick={onNavigate}
        className={`shrink-0 rounded-lg px-3 py-[7px] text-[12.5px] font-semibold transition-colors ${
          item.kind === "live"
            ? "bg-accent text-white hover:bg-[#ff6680]"
            : "border border-border text-text-primary hover:bg-surface-hover"
        }`}
      >
        {chipLabel(item.action.label)}
      </Link>
    )}
  </div>
);

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="px-2.5 pt-2 pb-1 font-mono text-[11px] font-semibold tracking-[1.2px] text-text-tertiary">
    {children}
  </p>
);

export const NotificationsMenu = ({
  items,
  unread,
}: {
  items: NotificationView[];
  unread: number;
}) => {
  const [open, setOpen] = useState(false);
  const [allRead, setAllRead] = useState(false);
  const [, start] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  const markAll = () => {
    setAllRead(true);
    start(async () => {
      await markAllNotificationsRead();
    });
  };

  const hasUnread = unread > 0 && !allRead;
  const isRead = (item: NotificationView) => allRead || !item.unread;
  const fresh = items.filter((i) => !isRead(i));
  const earlier = items.filter(isRead);

  const headerRow = (
    <div className="flex items-center justify-between px-4 pt-4 pb-3">
      <p className="text-base font-semibold text-text-primary">Notifications</p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={markAll}
          className="text-[12.5px] font-semibold text-accent transition-opacity hover:opacity-80"
        >
          Mark all read
        </button>
        <button
          type="button"
          aria-label="Close notifications"
          onClick={close}
          className="text-text-secondary transition-colors hover:text-text-primary lg:hidden"
        >
          <X size={20} aria-hidden />
        </button>
      </div>
    </div>
  );

  const list = (
    <div className="flex flex-col px-2 pt-1.5 pb-2.5">
      {items.length === 0 && (
        <p className="px-2.5 py-4 font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
          NOTHING HERE YET.
        </p>
      )}
      {fresh.length > 0 && <GroupLabel>NEW</GroupLabel>}
      {fresh.map((item) => (
        <Row key={item.id} item={item} read={false} onNavigate={close} />
      ))}
      {earlier.length > 0 && <GroupLabel>EARLIER</GroupLabel>}
      {earlier.map((item) => (
        <Row key={item.id} item={item} read onNavigate={close} />
      ))}
    </div>
  );

  const footer = (
    <Link
      href="/notifications"
      onClick={close}
      className="block px-4 py-3 text-center text-[12.5px] font-semibold text-text-secondary transition-colors hover:text-text-primary"
    >
      View all activity
    </Link>
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          hasUnread ? `Notifications (${unread} unread)` : "Notifications"
        }
        onClick={() => setOpen((v) => !v)}
        className={`relative flex size-[34px] items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          open
            ? "bg-accent-soft text-accent"
            : "text-text-secondary hover:text-text-primary"
        }`}
      >
        <Bell size={18} aria-hidden />
        {hasUnread && (
          <span
            aria-hidden
            className={`absolute top-1.5 right-1.5 size-2 rounded-full bg-accent ${
              open ? "ring-2 ring-surface" : "ring-2 ring-bg"
            }`}
          />
        )}
      </button>

      {open && (
        <>
          {/* Desktop — anchored dropdown, right-aligned */}
          <div
            role="dialog"
            aria-label="Notifications"
            className="absolute top-[calc(100%+10px)] right-0 z-[60] hidden w-[380px] flex-col overflow-hidden rounded-[14px] border border-border bg-surface-raised shadow-[0_16px_36px_rgba(0,0,0,0.4)] lg:flex"
          >
            {headerRow}
            <div aria-hidden className="h-px w-full bg-border" />
            <div className="max-h-[296px] overflow-y-auto">{list}</div>
            <div aria-hidden className="h-px w-full bg-border" />
            {footer}
          </div>

          {/* Mobile — top sheet panel */}
          <div className="fixed inset-0 z-[60] lg:hidden">
            <button
              type="button"
              aria-label="Close notifications"
              onClick={close}
              className="absolute inset-0 cursor-default bg-black/50"
            />
            <div
              role="dialog"
              aria-label="Notifications"
              className="absolute inset-x-0 top-0 flex max-h-[80dvh] flex-col rounded-b-[18px] border-b border-border bg-surface-raised shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
            >
              {headerRow}
              <div aria-hidden className="h-px w-full bg-border" />
              <div className="min-h-0 flex-1 overflow-y-auto">{list}</div>
              <div aria-hidden className="h-px w-full bg-border" />
              {footer}
              <div aria-hidden className="flex justify-center pt-1 pb-3">
                <span className="h-1 w-10 rounded-full bg-surface-hover" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

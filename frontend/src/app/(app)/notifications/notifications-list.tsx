"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AudioLines, CheckCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type {
  NotificationGroup,
  NotificationView,
} from "@/lib/dal/notifications";
import { markAllNotificationsRead } from "@/app/actions/notifications";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";

const filters = ["ALL", "LIVE", "SHARES", "FOLLOWS"] as const;
type Filter = (typeof filters)[number];

const groupOrder: NotificationGroup[] = ["TODAY", "THIS WEEK", "EARLIER"];

const NotificationRow = ({ item }: { item: NotificationView }) => (
  <li
    className={`flex items-center gap-3.5 px-3 py-4 lg:gap-4 lg:px-4 ${
      item.unread ? "bg-surface" : ""
    }`}
  >
    {item.system || !item.actorHandle ? (
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-linear-135 from-accent to-brand-purple text-white"
      >
        <AudioLines size={18} />
      </span>
    ) : (
      <Link
        href={`/profile/${item.actorHandle}`}
        aria-label={`${item.actor}'s profile`}
        className="shrink-0 transition-opacity hover:opacity-90"
      >
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-full text-base font-bold text-white"
          style={{ backgroundColor: item.color }}
        >
          {item.initial}
        </span>
      </Link>
    )}
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="text-sm leading-snug text-text-secondary">
        {item.actor && (
          <>
            {item.actorHandle ? (
              <Link
                href={`/profile/${item.actorHandle}`}
                className="font-semibold text-text-primary hover:underline"
              >
                {item.actor}
              </Link>
            ) : (
              <span className="font-semibold text-text-primary">{item.actor}</span>
            )}{" "}
          </>
        )}
        {item.message}
        {item.live && (
          <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2 py-0.5 align-middle font-mono text-[9px] font-semibold tracking-[1px] text-accent">
            <span aria-hidden className="size-1 rounded-full bg-accent" />
            LIVE
          </span>
        )}
      </p>
      <p className="font-mono text-[10.5px] text-text-tertiary">{item.time}</p>
    </div>
    {item.unread && <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent" />}
    {item.action && (
      <ButtonLink
        href={item.action.href}
        variant={item.kind === "live" ? "primary" : "secondary"}
        size="sm"
        className="shrink-0"
      >
        {item.action.label}
      </ButtonLink>
    )}
  </li>
);

export const NotificationsList = ({ items }: { items: NotificationView[] }) => {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [allRead, setAllRead] = useState(false);
  const [, start] = useTransition();

  const markAll = () => {
    setAllRead(true);
    start(async () => {
      await markAllNotificationsRead();
    });
  };

  const visible = items
    .filter((n) => filter === "ALL" || n.kind === filter.toLowerCase())
    .map((n) => (allRead ? { ...n, unread: false } : n));

  const groups = groupOrder
    .map((group) => ({ group, items: visible.filter((n) => n.group === group) }))
    .filter(({ items: rows }) => rows.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-end justify-between">
        <h1 className="font-poster text-[26px] lg:text-[46px]">Notifications</h1>
        <button
          type="button"
          onClick={markAll}
          className="flex items-center gap-1.5 pb-1 font-mono text-[11px] font-medium tracking-[1px] text-text-secondary transition-colors hover:text-text-primary"
        >
          <CheckCheck size={14} aria-hidden />
          MARK ALL READ
        </button>
      </header>

      <ul className="flex items-center gap-2 overflow-x-auto">
        {filters
          .filter((chip) => LIVE_SESSIONS_ENABLED || chip !== "LIVE")
          .map((chip) => (
          <li key={chip}>
            <button
              type="button"
              aria-pressed={filter === chip}
              onClick={() => setFilter(chip)}
              className={`rounded-[2px] px-2.5 py-[7px] font-mono text-[10.5px] tracking-[0.8px] whitespace-nowrap transition-colors ${
                filter === chip
                  ? "bg-accent font-semibold text-white"
                  : "border border-border bg-surface font-medium text-text-secondary hover:text-text-primary"
              }`}
            >
              {chip}
            </button>
          </li>
        ))}
      </ul>

      {groups.length === 0 && (
        <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
          NOTHING HERE YET.
        </p>
      )}

      {groups.map(({ group, items: rows }) => (
        <section key={group} aria-label={group} className="flex flex-col gap-2">
          <h2 className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">
            {group}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {rows.map((item) => (
              <NotificationRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

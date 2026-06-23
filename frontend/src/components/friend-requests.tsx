"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { FriendRequestView } from "@/lib/dal/social";
import { respondToRequest } from "@/app/actions/social";

// REQUESTS section on the Friends page — confirm/ignore pending follows.
// Rows are removed optimistically and restored if the action fails.
export const FriendRequests = ({ requests }: { requests: FriendRequestView[] }) => {
  const [resolved, setResolved] = useState<Set<string>>(new Set());
  const [, start] = useTransition();

  const visible = requests.filter((r) => !resolved.has(r.id));
  if (visible.length === 0) return null;

  const resolve = (followerId: string, accept: boolean) => {
    setResolved((prev) => new Set(prev).add(followerId));
    start(async () => {
      const result = await respondToRequest({ followerId, accept });
      if (!result.ok) {
        setResolved((prev) => {
          const next = new Set(prev);
          next.delete(followerId);
          return next;
        });
      }
    });
  };

  return (
    <section aria-labelledby="requests-heading">
      <div className="flex items-end justify-between pb-4">
        <h2 id="requests-heading" className="font-poster text-2xl tracking-[0.5px]">
          REQUESTS
        </h2>
        <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
          {visible.length} PENDING · TASTE MATCHES IN WAITING
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {visible.map((person) => (
          <li key={person.id}>
            <article className="flex items-center gap-4 py-5 lg:gap-[22px]">
              <Link
                href={`/profile/${person.handle}`}
                className="flex min-w-0 flex-1 items-center gap-4 transition-opacity hover:opacity-90 lg:gap-[22px]"
              >
                <span
                  aria-hidden
                  className="flex size-14 shrink-0 items-center justify-center rounded-[2px] text-xl font-bold text-white"
                  style={{ backgroundColor: person.color }}
                >
                  {person.initial}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-lg font-bold lg:text-[22px]">{person.name}</span>
                  <span className="font-mono text-[10.5px] font-medium tracking-[0.6px] text-text-tertiary">
                    {person.requestMeta}
                  </span>
                </span>
              </Link>
              <div className="flex shrink-0 items-center gap-2.5">
                <Button size="sm" onClick={() => resolve(person.id, true)}>
                  CONFIRM
                </Button>
                <Button size="sm" variant="secondary" onClick={() => resolve(person.id, false)}>
                  IGNORE
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
};

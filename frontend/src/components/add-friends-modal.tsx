"use client";

import { useState, useTransition } from "react";
import NextLink from "next/link";
import { Check, Copy, Link, Search, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { FollowState } from "@/components/follow-button";
import type { DirectoryPerson, FriendRequestView } from "@/lib/dal/social";
import { respondToRequest, setFollow } from "@/app/actions/social";

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">{children}</p>
);

const PersonRow = ({
  person,
  href,
  children,
}: {
  person: { name: string; initial: string; color: string; meta: string };
  href: string;
  children: React.ReactNode;
}) => (
  <li className="flex items-center gap-3 rounded-[10px] border border-border bg-surface px-3 py-2.5">
    <NextLink
      href={href}
      className="flex min-w-0 flex-1 items-center gap-3 transition-opacity hover:opacity-90"
    >
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
        style={{ backgroundColor: person.color }}
      >
        {person.initial}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-text-primary">
          {person.name}
        </span>
        <span className="truncate font-mono text-[10px] tracking-[0.6px] text-text-tertiary">
          {person.meta}
        </span>
      </span>
    </NextLink>
    {children}
  </li>
);

type AddFriendsModalProps = {
  requests: FriendRequestView[];
  /** Full directory (server-sorted by taste match) — searched client-side. */
  people: DirectoryPerson[];
  /** The viewer's own profile path — doubles as the invite link. */
  profilePath: string;
};

export const AddFriendsModal = ({ requests, people, profilePath }: AddFriendsModalProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [resolved, setResolved] = useState<Set<string>>(new Set());
  const [followed, setFollowed] = useState<Map<string, FollowState>>(new Map());
  const [copied, setCopied] = useState(false);
  const [, start] = useTransition();

  const visibleRequests = requests.filter((r) => !resolved.has(r.id));

  const q = query.trim().toLowerCase();
  const candidates = q
    ? people.filter((p) => `${p.name} ${p.handle}`.toLowerCase().includes(q))
    : people.filter((p) => (followed.get(p.id) ?? p.state) === "none").slice(0, 5);

  const resolveRequest = (followerId: string, accept: boolean) => {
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

  const add = (person: DirectoryPerson) => {
    setFollowed((prev) =>
      new Map(prev).set(person.id, person.isDemo ? "accepted" : "pending"),
    );
    start(async () => {
      const result = await setFollow({ userId: person.id, follow: true });
      setFollowed((prev) => {
        const next = new Map(prev);
        if (result.ok) next.set(person.id, result.state);
        else next.delete(person.id);
        return next;
      });
    });
  };

  const copyLink = () => {
    navigator.clipboard?.writeText(`${window.location.origin}${profilePath}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus size={13} aria-hidden />
        ADD FRIENDS
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add friends"
        subtitle="Find people — or share your invite link"
        footer={
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <p className="hidden items-center gap-2 font-mono text-xs text-text-secondary lg:flex">
              <Link size={14} aria-hidden className="text-text-tertiary" />
              {profilePath}
            </p>
            <Button size="sm" onClick={copyLink} className="w-full lg:w-auto">
              {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
              <span className="lg:hidden">{copied ? "COPIED" : "COPY INVITE LINK"}</span>
              <span className="hidden lg:inline">{copied ? "COPIED" : "COPY LINK"}</span>
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-[18px]">
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-[11px] transition-colors focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-soft">
            <Search size={16} aria-hidden className="shrink-0 text-text-tertiary" />
            <label htmlFor="friend-search" className="sr-only">
              Search by name or handle
            </label>
            <input
              id="friend-search"
              type="search"
              placeholder="Search by name or @handle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
            />
          </div>

          {visibleRequests.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <GroupLabel>REQUESTS · {visibleRequests.length}</GroupLabel>
              <ul className="flex flex-col gap-2">
                {visibleRequests.map((person) => (
                  <PersonRow
                    key={person.id}
                    person={person}
                    href={`/profile/${person.handle}`}
                  >
                    <Button size="sm" onClick={() => resolveRequest(person.id, true)}>
                      CONFIRM
                    </Button>
                    <button
                      type="button"
                      aria-label={`Ignore request from ${person.name}`}
                      onClick={() => resolveRequest(person.id, false)}
                      className="text-text-tertiary transition-colors hover:text-text-primary"
                    >
                      <X size={16} aria-hidden />
                    </button>
                  </PersonRow>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <GroupLabel>{q ? "PEOPLE" : "SUGGESTED"}</GroupLabel>
            {candidates.length === 0 ? (
              <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
                NO ONE FOUND.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {candidates.map((person) => {
                  const state = followed.get(person.id) ?? person.state;
                  return (
                    <PersonRow
                      key={person.id}
                      person={person}
                      href={`/profile/${person.handle.slice(1)}`}
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={state !== "none"}
                        onClick={() => add(person)}
                      >
                        {state === "none" ? (
                          <>
                            <UserPlus size={12} aria-hidden />
                            ADD
                          </>
                        ) : (
                          <>
                            <Check size={12} aria-hidden />
                            {state === "pending" ? "SENT" : "FOLLOWING"}
                          </>
                        )}
                      </Button>
                    </PersonRow>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
};

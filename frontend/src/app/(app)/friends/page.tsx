import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/components/auth-gate";
import { AddFriendsModal } from "@/components/add-friends-modal";
import { FollowButton } from "@/components/follow-button";
import { FriendRequests } from "@/components/friend-requests";
import { friendsOnAir, platformLabel, platformTextClass } from "@/lib/data";
import { getFriendsPageData } from "@/lib/dal/social";
import { getCurrentUser } from "@/lib/dal/user";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";

export const metadata: Metadata = {
  title: "Friends",
};

export default async function FriendsPage() {
  const user = await getCurrentUser();
  // Guests are redirected by the proxy; the AuthGate below covers stale sessions.
  const { followingCount, requests, directory } = user
    ? await getFriendsPageData(user.id)
    : { followingCount: 0, requests: [], directory: [] };

  return (
    <AuthGate
      icon="friends"
      title="Sign in to connect with friends"
      description="Follow friends, see who's on air, and share sets across platforms."
    >
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-0">
          <h1 className="font-poster text-5xl tracking-[-1px] lg:text-[64px]">FRIENDS</h1>
          <div className="flex items-center gap-[18px]">
            <p className="flex items-center gap-2 font-mono text-xs font-medium tracking-[1px] text-text-secondary">
              {followingCount} FOLLOWING
              {LIVE_SESSIONS_ENABLED && (
                <>
                  <span aria-hidden className="text-text-tertiary">·</span>
                  <span className="flex items-center gap-1.5 text-accent">
                    <span aria-hidden className="size-[7px] rounded-full bg-accent" />
                    6 ON AIR
                  </span>
                </>
              )}
            </p>
            <AddFriendsModal
              requests={requests}
              people={directory}
              profilePath={user ? `/profile/${user.handle}` : "/profile"}
            />
          </div>
        </div>
        <div aria-hidden className="h-px w-full bg-border" />
      </header>

      {/* ON AIR NOW — hidden while live sessions are off (LIVE_SESSIONS_ENABLED). */}
      {LIVE_SESSIONS_ENABLED && (
        <section aria-labelledby="on-air-now-heading" className="flex flex-col gap-[18px]">
        <div className="flex items-center justify-between">
          <h2 id="on-air-now-heading" className="font-poster text-2xl tracking-[0.5px]">
            ON AIR NOW
          </h2>
          <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
            LIVE FROM YOUR CIRCLE
          </p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border">
          {friendsOnAir.map((friend, i) => (
            <li key={friend.name} className={`lg:py-2 ${i === 0 ? "lg:pr-7" : "lg:px-7"}`}>
              <article className="flex flex-col gap-3.5">
                <span
                  aria-hidden
                  className="flex size-[54px] items-center justify-center rounded-full text-xl font-bold text-white"
                  style={{ backgroundColor: friend.color }}
                >
                  {friend.initial}
                </span>
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[1.5px] text-accent">
                  <span aria-hidden className="size-[7px] rounded-full bg-accent" />
                  LIVE
                </p>
                <h3 className="text-base font-bold">{friend.name}</h3>
                <p className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.8px]">
                  <span className={`font-semibold ${platformTextClass[friend.platform]}`}>
                    {platformLabel[friend.platform]}
                  </span>
                  <span aria-hidden className="text-text-tertiary">·</span>
                  <span className="font-medium text-text-tertiary">{friend.playing}</span>
                </p>
              </article>
            </li>
          ))}
        </ul>
      </section>
      )}

      <FriendRequests requests={requests} />

      <section aria-labelledby="directory-heading">
        <div className="flex items-end justify-between pb-4">
          <h2 id="directory-heading" className="font-poster text-2xl tracking-[0.5px]">
            DIRECTORY
          </h2>
          <p className="font-mono text-[11px] font-medium tracking-[1px] text-text-tertiary">
            {followingCount} FOLLOWING · SORTED BY TASTE MATCH
          </p>
        </div>
        <ul className="divide-y divide-border border-y border-border">
          {directory.map((person) => (
            <li key={person.id}>
              <article className="flex items-center gap-4 py-5 lg:gap-[22px]">
                <Link
                  href={`/profile/${person.handle.slice(1)}`}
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
                    <span className="font-mono text-[11px] font-medium tracking-[0.8px] text-text-tertiary">
                      {person.taste}
                    </span>
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.6px] text-text-tertiary">
                      {person.shared}
                    </span>
                  </span>
                </Link>
                <div className="flex shrink-0 flex-col items-end gap-2.5">
                  <FollowButton
                    userId={person.id}
                    initialState={person.state}
                    autoAccepts={person.isDemo}
                  />
                  <p className="font-mono text-[10.5px] font-medium tracking-[0.8px] text-accent">
                    TASTE MATCH {person.match}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </AuthGate>
  );
}

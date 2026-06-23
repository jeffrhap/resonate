import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { FollowButton } from "@/components/follow-button";
import { GatedButton } from "@/components/gated-button";
import { PlatformDots } from "@/components/platform-dots";
import { ShareLinkButton } from "@/components/share-link-button";
import { platformBgClass, platformLabel } from "@/lib/data";
import { getFollowState, isOnAir } from "@/lib/dal/social";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";
import {
  getCurrentUser,
  getProfileForUser,
  getUserByHandle,
} from "@/lib/dal/user";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const user = await getUserByHandle(handle);
  return { title: user?.name ?? "Profile" };
}

const profileTabs = ["PLAYLISTS", "LIVESETS", "ACTIVITY"];

// Public profile — guests can browse; Follow/Message prompt sign-in.
export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [user, viewer] = await Promise.all([
    getUserByHandle(handle),
    getCurrentUser(),
  ]);
  if (!user) notFound();
  if (viewer?.id === user.id) redirect("/profile");

  const [profile, followState, onAir] = await Promise.all([
    getProfileForUser(user.id),
    viewer ? getFollowState(viewer.id, user.id) : Promise.resolve("none" as const),
    isOnAir(user.id),
  ]);
  if (!profile) notFound();

  return (
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-9">
          {profile.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.image}
              alt=""
              aria-hidden
              className="size-[78px] rounded-full object-cover lg:size-[132px]"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-[78px] shrink-0 items-center justify-center rounded-full text-3xl font-bold text-white lg:size-[132px] lg:text-6xl"
              style={{ backgroundColor: user.color ?? "#62657a" }}
            >
              {profile.initial}
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-3.5">
              <h1 className="font-poster text-[28px] leading-none lg:text-[56px]">
                {profile.name.toUpperCase()}
              </h1>
              {LIVE_SESSIONS_ENABLED && onAir && (
                <Link
                  href="/session"
                  className="flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[1px] text-accent transition-opacity hover:opacity-80"
                >
                  <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                  ON AIR
                </Link>
              )}
            </div>
            <p className="font-mono text-xs text-text-tertiary">{profile.handle}</p>
            {profile.bio && (
              <p className="text-sm text-text-secondary">{profile.bio}</p>
            )}
            {profile.platforms.length > 0 && (
              <ul className="flex flex-wrap items-center gap-2">
                {profile.platforms.map((platform) => (
                  <li
                    key={platform}
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.8px] text-text-secondary"
                  >
                    <span
                      aria-hidden
                      className={`size-1.5 rounded-full ${platformBgClass[platform]}`}
                    />
                    {platformLabel[platform]}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FollowButton
            userId={user.id}
            initialState={followState}
            autoAccepts={user.isDemo}
            variant="profile"
          />
          <GatedButton variant="secondary" className="flex-1 lg:flex-none">
            <MessageCircle size={13} aria-hidden />
            MESSAGE
          </GatedButton>
          <ShareLinkButton
            path={`/profile/${user.handle}`}
            ariaLabel="Share profile"
            size={15}
            className="flex size-[34px] items-center justify-center rounded-[7px] border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </div>

        <dl className="flex items-center gap-8 border-b border-border pb-6">
          {profile.stats.map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1">
              <dd className="font-poster text-[26px] leading-none lg:text-[32px]">
                {value}
              </dd>
              <dt className="font-mono text-[10px] tracking-[1.5px] text-text-tertiary">
                {label}
              </dt>
            </div>
          ))}
        </dl>
      </header>

      <nav
        aria-label="Profile sections"
        className="flex items-center gap-2.5 font-mono text-xs tracking-[1.5px]"
      >
        {profileTabs.map((tab, i) => (
          <span key={tab} className="flex items-center gap-2.5">
            {i > 0 && (
              <span aria-hidden className="text-text-tertiary">
                ·
              </span>
            )}
            <button
              type="button"
              aria-current={tab === "PLAYLISTS" ? "true" : undefined}
              className={`transition-colors ${
                tab === "PLAYLISTS"
                  ? "font-semibold text-accent"
                  : "font-medium text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab}
            </button>
          </span>
        ))}
      </nav>

      <section aria-label="Playlists">
        {profile.playlists.length === 0 ? (
          <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NO PLAYLISTS YET.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {profile.playlists.map((playlist) => (
              <li key={playlist.id}>
                <Link
                  href={`/playlist/${playlist.id}`}
                  className="flex flex-col gap-2.5 transition-opacity hover:opacity-90"
                >
                  <figure className="relative h-[96px] overflow-hidden rounded-xl lg:h-[230px]">
                    <Image
                      src={playlist.cover}
                      alt={`${playlist.name} cover art`}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                    />
                  </figure>
                  <h3 className="text-[15px] font-semibold">{playlist.name}</h3>
                  <p className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.8px] text-text-tertiary">
                    {playlist.tracks}
                    <PlatformDots platforms={playlist.platforms} size={6} />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

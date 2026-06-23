import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Settings } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { ButtonLink } from "@/components/ui/button";
import { PlatformDots } from "@/components/platform-dots";
import { ShareLinkButton } from "@/components/share-link-button";
import { platformBgClass, platformLabel } from "@/lib/data";
import {
  getCurrentUser,
  getProfileForUser,
  type ProfileView,
} from "@/lib/dal/user";

export async function generateMetadata(): Promise<Metadata> {
  const user = await getCurrentUser();
  return { title: user?.name ?? "Profile" };
}

const profileTabs = ["PLAYLISTS", "LIVESETS", "ACTIVITY"];

const roundIconButton =
  "flex size-11 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// Rendered (hidden) behind the AuthGate when signed out / stale session.
const emptyProfile: ProfileView = {
  name: "",
  handle: "",
  initial: "",
  image: null,
  bio: "",
  platforms: [],
  stats: [],
  playlists: [],
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const profile =
    (user ? await getProfileForUser(user.id) : null) ?? emptyProfile;

  return (
    <AuthGate
      icon="profile"
      title="Sign in to view your profile"
      description="Your playlists, livesets and activity live here."
    >
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          {profile.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.image}
              alt=""
              aria-hidden
              className="size-[68px] rounded-full object-cover lg:size-[120px]"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-[68px] items-center justify-center rounded-full bg-linear-135 from-accent to-brand-purple text-3xl font-bold text-white lg:size-[120px] lg:text-5xl"
            >
              {profile.initial}
            </span>
          )}
          <div className="flex flex-col gap-2.5">
            <h1 className="font-poster text-[30px] leading-none lg:text-[44px]">
              {profile.name}
            </h1>
            <p className="font-mono text-xs text-text-tertiary">{profile.handle}</p>
            {profile.bio && (
              <p className="text-sm text-text-secondary">{profile.bio}</p>
            )}
            {profile.platforms.length > 0 && (
              <ul className="flex flex-wrap items-center gap-2">
                {profile.platforms.map((platform) => (
                  <li
                    key={platform}
                    className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 font-mono text-[10.5px] text-text-secondary"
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
            <dl className="flex items-center gap-6 pt-1.5">
              {profile.stats.map(([value, label]) => (
                <div key={label} className="flex items-baseline gap-1.5">
                  <dd className="text-lg font-bold">{value}</dd>
                  <dt className="font-mono text-[10px] tracking-[1px] text-text-tertiary">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <ButtonLink href="/profile/edit" variant="secondary" className="flex-1 lg:flex-none">
            <Pencil size={13} aria-hidden />
            EDIT PROFILE
          </ButtonLink>
          <ShareLinkButton
            path={user ? `/profile/${user.handle}` : "/profile"}
            ariaLabel="Share profile"
            className={roundIconButton}
          />
          <Link href="/settings" aria-label="Settings" className={roundIconButton}>
            <Settings size={17} aria-hidden />
          </Link>
        </div>
      </header>

      <nav aria-label="Profile sections" className="flex gap-7 border-b border-border">
        {profileTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-current={tab === "PLAYLISTS" ? "true" : undefined}
            className={`-mb-px border-b-2 pb-3 font-mono text-xs tracking-[1.5px] transition-colors ${
              tab === "PLAYLISTS"
                ? "border-accent font-semibold text-text-primary"
                : "border-transparent font-medium text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      <section aria-label="Playlists">
        {profile.playlists.length === 0 ? (
          <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NO PLAYLISTS YET — CREATE YOUR FIRST ONE IN THE CRATE.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {profile.playlists.map((playlist) => (
              <li key={playlist.id}>
                <Link
                  href={`/playlist/${playlist.id}`}
                  className="flex flex-col gap-2.5 transition-opacity hover:opacity-90"
                >
                  <figure className="relative h-[130px] overflow-hidden rounded-xl lg:h-[230px]">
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
    </AuthGate>
  );
}

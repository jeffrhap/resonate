import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthGate } from "@/components/auth-gate";
import { CreatePlaylistModal } from "@/components/create-playlist-modal";
import { MetaRow } from "@/components/meta-row";
import { SectionHead } from "@/components/section-head";
import { getCurrentUser } from "@/lib/dal/user";
import { getCrateForUser } from "@/lib/dal/crate";

export const metadata: Metadata = {
  title: "The Crate",
};

const crateFilters = ["ALL", "PLAYLISTS", "LIVESETS", "MIXES"];

export default async function CratePage() {
  const user = await getCurrentUser();
  // Guests are redirected by the proxy; the AuthGate below covers stale sessions.
  const crate = user
    ? await getCrateForUser(user.id)
    : { collections: [], recentlySaved: [], stats: "" };
  const { collections, recentlySaved, stats } = crate;

  return (
    <AuthGate
      icon="crate"
      title="Sign in to build your Crate"
      description="Save livesets and playlists from any platform and organize them into collections."
    >
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-0">
          <h1 className="font-poster text-5xl tracking-[-1px] lg:text-[64px]">
            THE CRATE
          </h1>
          <div className="flex items-center gap-[18px] lg:pb-2">
            <div className="flex flex-col gap-[7px] lg:items-end">
              <p className="font-mono text-xs font-medium tracking-[1.5px] text-text-secondary">
                {stats}
              </p>
              <p className="font-mono text-[10px] tracking-[1.5px] text-text-tertiary">
                YOUR PERSONAL LIBRARY ACROSS SERVICES
              </p>
            </div>
            <CreatePlaylistModal existingNames={collections.map((c) => c.name)} />
          </div>
        </div>
        <ul className="flex items-center gap-3.5 font-mono text-xs tracking-[1.5px]">
          {crateFilters.map((filter, i) => (
            <li key={filter} className="flex items-center gap-3.5">
              {i > 0 && (
                <span aria-hidden className="tracking-normal text-text-tertiary">
                  ·
                </span>
              )}
              <button
                type="button"
                className={`transition-colors ${
                  filter === "ALL"
                    ? "font-semibold text-accent"
                    : "font-medium text-text-secondary hover:text-text-primary"
                }`}
              >
                {filter}
              </button>
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-px w-full bg-border" />
      </header>

      <section aria-labelledby="collections-heading" className="flex flex-col gap-3.5">
        <SectionHead
          label="COLLECTIONS"
          meta={`${collections.length} ${collections.length === 1 ? "COLLECTION" : "COLLECTIONS"}`}
        />
        {collections.length === 0 ? (
          <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NO COLLECTIONS YET — CREATE YOUR FIRST PLAYLIST.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  href={`/playlist/${collection.id}`}
                  className="block transition-opacity hover:opacity-90"
                >
                <article className="flex h-[120px] overflow-hidden rounded-[2px] bg-surface">
                  <span
                    aria-hidden
                    className="w-[5px] shrink-0"
                    style={{ backgroundColor: collection.spineColor }}
                  />
                  <div className="flex flex-col gap-3.5 p-5">
                    <h3 className="font-poster text-[30px]">{collection.name}</h3>
                    <p className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[1.5px] text-text-secondary">
                      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                      {collection.tracks}
                    </p>
                  </div>
                </article>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recently-saved-heading" className="flex flex-col gap-[22px]">
        <SectionHead label="RECENTLY SAVED" meta="SORTED BY DATE ↓" />
        {recentlySaved.length === 0 ? (
          <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NOTHING SAVED YET — BOOKMARK A PLAYLIST TO SEE IT HERE.
          </p>
        ) : (
          <ul className="grid gap-x-6 gap-y-[22px] sm:grid-cols-2 lg:grid-cols-3">
            {recentlySaved.map((item, i) => (
              <li key={item.id}>
                {/* The playlist link wraps cover + title only, so the curator
                    credit below can link to their profile (no nested <a>). */}
                <article className="flex flex-col gap-3.5">
                <Link
                  href={`/playlist/${item.id}`}
                  className="flex flex-col gap-3.5 transition-opacity hover:opacity-90"
                >
                  <figure className="relative aspect-square overflow-hidden rounded-[2px]">
                    <Image
                      src={item.cover}
                      alt={`${item.title} cover art`}
                      fill
                      preload={i === 0}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                    <figcaption
                      className={`absolute top-[18px] right-6 px-[11px] py-[7px] font-mono text-[11px] tracking-[1.5px] text-bg ${
                        item.platform === "spotify"
                          ? "bg-spotify"
                          : item.platform === "soundcloud"
                            ? "bg-soundcloud"
                            : "bg-youtube"
                      }`}
                      style={{ rotate: `${item.stampRotation}deg` }}
                    >
                      {item.stamp}
                    </figcaption>
                  </figure>
                  <h3 className="font-poster text-[28px]">{item.title}</h3>
                </Link>
                  <MetaRow
                    parts={[
                      { label: item.curator, href: `/profile/${item.curatorHandle}` },
                      { platform: item.platform },
                      item.count,
                      item.duration,
                    ]}
                    className="text-text-secondary"
                  />
                  <p className="font-mono text-[10px] tracking-[1.5px] text-text-tertiary">
                    {item.savedAgo}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </AuthGate>
  );
}

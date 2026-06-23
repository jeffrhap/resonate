import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Music, Play, Radio, SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { FollowButton } from "@/components/follow-button";
import { PlatformDots } from "@/components/platform-dots";
import { SearchBar } from "@/components/search-bar";
import { SectionHead } from "@/components/section-head";
import {
  platformBgClass,
  platformLabel,
  platformTextClass,
  searchSuggestions,
} from "@/lib/data";
import { search } from "@/lib/dal/search";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";
import { getCurrentUser } from "@/lib/dal/user";

export const metadata: Metadata = {
  title: "Search",
};

const filterChips = [
  { label: "ALL", type: null },
  { label: "PLAYLISTS", type: "playlists" },
  { label: "LIVESETS", type: "livesets" },
  { label: "PEOPLE", type: "people" },
  { label: "TRACKS", type: "tracks" },
] as const;

type ChipType = (typeof filterChips)[number]["type"];

// Filter-chip spec from the BUTTONS & CONTROLS board: active = accent fill,
// resting = surface + border. Chips are links so the filter survives reloads.
const Chips = ({ query, active }: { query: string; active: ChipType }) => (
  <ul className="flex items-center gap-2 overflow-x-auto">
    {filterChips.map((chip) => (
      <li key={chip.label}>
        <Link
          href={`/search?q=${encodeURIComponent(query)}${chip.type ? `&type=${chip.type}` : ""}`}
          aria-current={chip.type === active ? "true" : undefined}
          className={`block rounded-[2px] px-2.5 py-[7px] font-mono text-[10.5px] tracking-[0.8px] whitespace-nowrap transition-colors ${
            chip.type === active
              ? "bg-accent font-semibold text-white"
              : "border border-border bg-surface font-medium text-text-secondary hover:text-text-primary"
          }`}
        >
          {chip.label}
        </Link>
      </li>
    ))}
  </ul>
);

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q, type: typeRaw } = await searchParams;
  const query = q ?? "";
  const type: ChipType = filterChips.some((c) => c.type === typeRaw)
    ? (typeRaw as ChipType)
    : null;

  const viewer = await getCurrentUser();
  const { topResult, playlists, people, tracks, total } = await search(
    query,
    viewer?.id ?? null,
  );
  const hasResults = playlists.length + people.length + tracks.length > 0;

  const show = (section: Exclude<ChipType, null>) => !type || type === section;
  const visibleCount =
    (show("playlists") ? playlists.length : 0) +
    (show("people") ? people.length : 0) +
    (show("tracks") ? tracks.length : 0);

  if (!hasResults) {
    return (
      <div className="flex flex-col gap-6 px-[18px] py-5 lg:px-14 lg:py-[26px]">
        <SearchBar query={query} />
        <EmptyState
          icon={SearchX}
          headline={query ? "No results found" : "Search RESONATE"}
          body={
            query
              ? `We couldn't find anything for “${query}”. Try a broader mood or genre.`
              : "Find playlists, people, and tracks across every platform."
          }
        >
          <div className="flex items-center gap-2.5 pt-1">
            <span className="font-mono text-[11px] tracking-[1px] text-text-tertiary">TRY</span>
            {searchSuggestions.map((suggestion) => (
              <Link
                key={suggestion}
                href={`/search?q=${encodeURIComponent(suggestion)}`}
                className="rounded-lg border border-border bg-surface-raised px-3 py-[7px] text-[13px] text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              >
                {suggestion}
              </Link>
            ))}
          </div>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-4">
        <SearchBar query={query} total={`${total} RESULTS`} />
        <Chips query={query} active={type} />
      </header>

      {visibleCount === 0 && (
        <p className="font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
          NO {type?.toUpperCase()} FOR “{query}” — TRY ANOTHER FILTER.
        </p>
      )}

      {!type && topResult && (
        <section aria-labelledby="top-result-heading" className="flex flex-col gap-4">
          <SectionHead label="TOP RESULT" meta="BEST MATCH" />
          <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface lg:h-[280px] lg:flex-row">
            <figure className="relative h-[180px] w-full shrink-0 lg:h-full lg:w-[420px]">
              <Image
                src={topResult.cover}
                alt={`${topResult.title} cover art`}
                fill
                preload
                sizes="(min-width: 1024px) 420px, 100vw"
                className="object-cover"
              />
              <figcaption className="absolute top-[18px] left-[18px] flex -rotate-[7deg] items-center gap-1.5 bg-accent px-[11px] py-[7px] font-mono text-[11px] tracking-[1.5px] text-white">
                <span aria-hidden className="size-1.5 rounded-full bg-white" />
                {topResult.stamp}
              </figcaption>
            </figure>
            <div className="flex flex-1 flex-col justify-center gap-3.5 p-5 lg:p-9">
              <p className={`font-mono text-[11px] font-semibold tracking-[2px] ${platformTextClass[topResult.platform]}`}>
                {topResult.kicker}
              </p>
              <h2 className="font-poster text-[27px] leading-[0.95] lg:text-[58px]">
                {topResult.title}
              </h2>
              <p className="font-mono text-[11px] tracking-[1px] text-text-secondary">
                <Link
                  href={`/profile/${topResult.curatorHandle}`}
                  className="transition-colors hover:text-text-primary"
                >
                  {topResult.curator}
                </Link>
                {` · ${topResult.platformsLabel}`}
              </p>
              <div className="flex flex-col gap-2.5 pt-1.5 lg:flex-row lg:items-center">
                {LIVE_SESSIONS_ENABLED && (
                  <ButtonLink href="/session/host">
                    <Radio size={13} aria-hidden />
                    GO LIVE
                  </ButtonLink>
                )}
                <ButtonLink href={`/playlist/${topResult.id}`} variant="secondary">
                  <Play size={13} aria-hidden />
                  OPEN
                </ButtonLink>
              </div>
            </div>
          </article>
        </section>
      )}

      {show("playlists") && playlists.length > 0 && (
        <section aria-labelledby="playlists-heading" className="flex flex-col gap-4">
          <SectionHead label="PLAYLISTS" meta={`${playlists.length} MATCHES`} />
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                <Link href={`/playlist/${playlist.id}`} className="flex flex-col gap-2.5 transition-opacity hover:opacity-90">
                  <figure className="relative h-[120px] overflow-hidden rounded-lg lg:h-[184px]">
                    <Image
                      src={playlist.cover}
                      alt={`${playlist.name} cover art`}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                    />
                  </figure>
                  <h3 className="font-poster text-lg leading-none lg:text-xl">{playlist.name}</h3>
                  <p className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.8px] text-text-tertiary">
                    {playlist.tracks}
                    <PlatformDots platforms={playlist.platforms} size={6} />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {show("people") && people.length > 0 && (
        <section aria-labelledby="people-heading" className="flex flex-col gap-4">
          <SectionHead label="PEOPLE" meta={`${people.length} MATCHES`} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {people.map((person) => (
              <li
                key={person.id}
                className="flex flex-col items-start gap-3 rounded-xl border border-border bg-surface p-4"
              >
                <Link
                  href={`/profile/${person.handle.replace(/^@/, "")}`}
                  className="flex flex-col gap-3"
                >
                  <span
                    aria-hidden
                    className="flex size-[60px] items-center justify-center rounded-full text-xl font-bold text-white"
                    style={{ backgroundColor: person.color }}
                  >
                    {person.initial}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-[15px] font-bold">{person.name}</h3>
                    <p className="font-mono text-[10.5px] text-text-tertiary">{person.handle}</p>
                  </div>
                </Link>
                {!person.self && (
                  <FollowButton
                    userId={person.id}
                    initialState={person.state}
                    autoAccepts={person.isDemo}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {show("tracks") && tracks.length > 0 && (
        <section aria-labelledby="tracks-heading" className="flex flex-col gap-1">
          <SectionHead label="TRACKS" meta={`${tracks.length} MATCHES`} className="pb-3" />
          <ul className="divide-y divide-border border-y border-border">
            {tracks.map((track, i) => (
              <li key={`${track.title}-${i}`} className="flex items-center gap-3.5 py-3.5 lg:gap-4">
                <span
                  aria-hidden
                  className={`flex size-11 shrink-0 items-center justify-center rounded-[7px] text-bg lg:size-[54px] ${platformBgClass[track.platform]}`}
                >
                  <Music size={18} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="truncate font-poster text-[17px] lg:text-[19px]">{track.title}</h3>
                  <p className="font-mono text-[10.5px] tracking-[0.8px] text-text-tertiary">
                    {track.artist}
                  </p>
                </div>
                <span className="hidden w-[150px] items-center gap-1.5 font-mono text-[11px] tracking-[0.5px] lg:flex">
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${platformBgClass[track.platform]}`}
                  />
                  <span className={platformTextClass[track.platform]}>
                    {platformLabel[track.platform]}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-text-tertiary lg:w-14 lg:text-right">
                  {track.duration}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

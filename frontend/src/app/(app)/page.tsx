import Image from "next/image";
import Link from "next/link";
import { Headphones, Play } from "lucide-react";
import { HomeCrateRail } from "@/components/home-crate-rail";
import { MetaRow } from "@/components/meta-row";
import { TrackActions } from "@/components/track-actions";
import {
  dispatchOnAir,
  eqBars,
  platformBgClass,
  platformLabel,
  platformTextClass,
  pullQuote,
} from "@/lib/data";
import { getCurrentUser } from "@/lib/dal/user";
import { getRotation, type RotationItem } from "@/lib/dal/playlists";
import { getCratePlaylistIds, getCrateRail } from "@/lib/dal/crate";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";

const rotationFilters = LIVE_SESSIONS_ENABLED
  ? ["ALL", "LIVE", "REPLAY"]
  : ["ALL", "REPLAY"];

// The cover story is the #1 set in tonight's rotation — title, cover, curator
// and PLAY all point at that one real playlist, so the hero matches what it opens.
const CoverStory = ({ hero }: { hero: RotationItem }) => (
  <section aria-label="Cover story" className="px-[18px] py-5 lg:px-14 lg:py-[26px]">
    <article className="flex flex-col gap-6 border-y border-border py-6 lg:flex-row lg:gap-10 lg:py-0">
      <div className="flex flex-1 flex-col gap-8 lg:justify-between lg:gap-0 lg:py-6">
        <div className="flex flex-col gap-4 lg:gap-[22px]">
          <p className="font-mono text-[13px] tracking-[2px] text-accent">
            COVER STORY — TONIGHT&apos;S ROTATION
          </p>
          <h1 className="font-poster text-[52px] leading-[0.92] lg:text-[96px]">
            {hero.title}
          </h1>
          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[13px] tracking-[1.5px] text-text-secondary">
              A{" "}
              <span className={platformTextClass[hero.platform]}>
                {platformLabel[hero.platform]}
              </span>{" "}
              SET BY {hero.curator}
            </p>
            {hero.quote && (
              <p className="max-w-md text-[15px] leading-[1.4] text-text-secondary">
                {hero.quote}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link
            href={`/playlist/${hero.id}`}
            className="flex items-center gap-2.5 bg-accent px-[22px] py-3.5 font-mono text-sm tracking-[1.5px] text-black transition-colors hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            PLAY
            <Headphones size={14} aria-hidden className="lg:hidden" />
            <Play size={14} fill="currentColor" aria-hidden className="hidden lg:block" />
          </Link>
          <p className="font-mono text-[13px] tracking-[1.5px] text-text-secondary">
            {hero.duration || hero.time}
          </p>
        </div>
      </div>
      <figure className="relative h-[280px] w-full shrink-0 lg:h-[430px] lg:w-[520px]">
        <Image
          src={hero.cover}
          alt={`${hero.title} cover art`}
          fill
          preload
          sizes="(min-width: 1024px) 520px, 100vw"
          className="rounded-[2px] object-cover"
        />
        <figcaption
          className={`absolute top-[18px] right-[18px] -rotate-[7deg] px-3 py-2 font-mono text-xs tracking-[1.5px] text-bg ${platformBgClass[hero.platform]}`}
        >
          {platformLabel[hero.platform]}
        </figcaption>
      </figure>
    </article>
  </section>
);

const Rotation = ({
  entries,
  cratePlaylistIds,
}: {
  entries: RotationItem[];
  cratePlaylistIds: Set<string>;
}) => (
  <section aria-labelledby="rotation-heading" className="min-w-0 flex-1 lg:py-9 lg:pr-12">
    <div className="flex items-center justify-between border-b border-border pb-4">
      <h2 id="rotation-heading" className="font-poster text-2xl lg:text-[34px]">
        THE ROTATION
      </h2>
      <ul className="flex items-center gap-2 font-mono text-xs tracking-[1px]">
        {rotationFilters.map((filter, i) => (
          <li key={filter} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-text-tertiary">·</span>}
            <button
              type="button"
              className={`transition-colors ${
                filter === "ALL" ? "text-accent" : "text-text-tertiary hover:text-text-primary"
              }`}
            >
              {filter}
            </button>
          </li>
        ))}
      </ul>
    </div>
    <ol className="divide-y divide-border border-b border-border">
      {entries.map((entry) => (
        <li key={entry.id}>
          <article className="flex items-center gap-3.5 py-4 lg:gap-[18px]">
            <span
              aria-hidden
              className="hidden font-poster text-[42px] text-text-tertiary sm:block"
            >
              {entry.index}
            </span>
            <Link href={`/playlist/${entry.id}`} className="shrink-0">
              <Image
                src={entry.cover}
                alt=""
                width={68}
                height={68}
                className="size-[68px] rounded-[2px] object-cover"
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
              <h3 className="font-poster text-[19px]">
                <Link
                  href={`/playlist/${entry.id}`}
                  className="transition-colors hover:text-accent"
                >
                  {entry.title}
                </Link>
              </h3>
              <MetaRow
                parts={[
                  { label: entry.curator, href: `/profile/${entry.curatorHandle}` },
                  { platform: entry.platform },
                  entry.count,
                  entry.duration,
                ]}
              />
              {entry.quote && (
                <p className="text-[13px] text-text-secondary italic">{entry.quote}</p>
              )}
            </div>
            <div className="flex w-[84px] shrink-0 flex-col items-end gap-[5px]">
              <time className="font-mono text-[11px] tracking-[1px] text-text-tertiary">
                {entry.time}
              </time>
            </div>
            <TrackActions
              title={entry.title}
              subtitle={`${entry.curator} · ${entry.count}`}
              playlistId={entry.id}
              savedToCrate={cratePlaylistIds.has(entry.id)}
              profileHref={`/profile/${entry.curatorHandle}`}
            />
          </article>
        </li>
      ))}
    </ol>
  </section>
);

const OnAirEq = () => (
  <span aria-hidden className="flex h-4 items-end gap-0.5">
    {eqBars.map((height, i) => (
      <span key={i} className="w-[3px] bg-accent" style={{ height }} />
    ))}
  </span>
);

const Dispatch = ({
  crateCount,
  crateItems,
}: {
  crateCount: number;
  crateItems: React.ComponentProps<typeof HomeCrateRail>["items"];
}) => (
  <aside className="hidden w-96 shrink-0 flex-col gap-[30px] border-l border-border pt-9 pl-[34px] lg:flex">
    {LIVE_SESSIONS_ENABLED && (
    <section aria-labelledby="on-air-heading">
      <div className="flex items-center justify-between pb-3.5">
        <h2 id="on-air-heading" className="font-poster text-[21px] tracking-[0.5px]">
          ON AIR
        </h2>
        <p className="font-mono text-[11px] font-medium tracking-[1px] text-accent">
          06 LIVE
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {dispatchOnAir.map((friend) => (
          <li key={friend.name} className="flex items-center gap-3 py-[13px]">
            <OnAirEq />
            <span
              aria-hidden
              className="flex size-[34px] items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: friend.color }}
            >
              {friend.name[0]}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <p className="text-sm font-semibold">{friend.name}</p>
              <p className="font-mono text-[10.5px] font-medium tracking-[0.6px] text-text-tertiary">
                {friend.meta}
              </p>
            </div>
            <p className="font-mono text-xs font-medium text-text-secondary">
              {friend.listeners}
            </p>
          </li>
        ))}
      </ul>
    </section>
    )}

    <blockquote className="flex flex-col gap-3 border-l-[3px] border-accent py-0.5 pl-4">
      <p className="text-lg leading-[1.4] font-medium">{pullQuote.quote}</p>
      <cite className="font-mono text-[10.5px] font-medium tracking-[0.8px] text-text-tertiary not-italic">
        {pullQuote.attribution}
      </cite>
    </blockquote>

    <HomeCrateRail count={crateCount} items={crateItems} />
  </aside>
);

export default async function HomePage() {
  const user = await getCurrentUser();
  const [rotation, cratePlaylistIds, crateRail] = await Promise.all([
    getRotation(user?.id ?? null),
    user ? getCratePlaylistIds(user.id) : Promise.resolve(new Set<string>()),
    user ? getCrateRail(user.id) : Promise.resolve({ count: 0, items: [] }),
  ]);
  const hero = rotation[0] ?? null;

  return (
    <>
      {hero && <CoverStory hero={hero} />}
      <div className="flex px-[18px] pb-13 lg:px-14">
        <Rotation entries={rotation} cratePlaylistIds={cratePlaylistIds} />
        <Dispatch crateCount={crateRail.count} crateItems={crateRail.items} />
      </div>
    </>
  );
}

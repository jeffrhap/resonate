import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MetaRow } from "@/components/meta-row";
import { SectionHead } from "@/components/section-head";
import { chartEntries, curatedPicks, moods } from "@/lib/data";

export const metadata: Metadata = {
  title: "Discover",
};

const discoverTabs = ["GENRES", "MOODS", "CHARTS", "NEW"];

export default function DiscoverPage() {
  return (
    <div className="flex flex-col gap-7 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <header className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-end lg:justify-between lg:gap-0">
        <h1 className="font-poster text-5xl tracking-[-1px] lg:text-[64px]">DISCOVER</h1>
        <ul className="flex items-center gap-2.5 font-mono text-[13px] tracking-[1.5px] lg:pb-2">
          {discoverTabs.map((tab, i) => (
            <li key={tab} className="flex items-center gap-2.5">
              {i > 0 && <span aria-hidden className="text-text-tertiary">·</span>}
              <button
                type="button"
                className={`transition-colors ${
                  tab === "MOODS" ? "text-accent" : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab}
              </button>
            </li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="curated-heading" className="flex flex-col gap-7">
        <SectionHead label="CURATED THIS WEEK" meta="03 PICKS" />
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {curatedPicks.map((pick, i) => (
            <article key={pick.title} className="flex flex-col gap-3.5">
              <figure className="relative h-64 overflow-hidden">
                <Image
                  src={pick.cover}
                  alt={`${pick.title} cover art`}
                  fill
                  preload={i === 0}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                {pick.stamp && (
                  <figcaption className="absolute top-[18px] left-6 -rotate-[7deg] bg-spotify px-[11px] py-[7px] font-mono text-[11px] tracking-[1.5px] text-bg">
                    {pick.stamp}
                  </figcaption>
                )}
              </figure>
              <h3 className="font-poster text-[30px] leading-[0.95]">{pick.title}</h3>
              <MetaRow
                parts={[pick.curator, { platform: pick.platform }, pick.detail]}
                className="text-text-secondary"
              />
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="mood-heading" className="flex flex-col gap-7">
        <SectionHead label="BY MOOD" meta="TAP A FEELING" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {moods.map((mood) => (
            <li key={mood.word}>
              <Link
                href={`/search?q=${encodeURIComponent(mood.word.toLowerCase())}`}
                className={`flex h-[118px] w-full flex-col justify-between px-5 py-[18px] text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  mood.variant === "accent"
                    ? "bg-accent text-bg hover:bg-[#ff6680] active:bg-[#e03a59]"
                    : "bg-surface hover:bg-surface-hover"
                }`}
              >
                <span
                  className={`font-mono text-[10px] tracking-[1.5px] ${
                    mood.variant === "accent" ? "" : "text-text-tertiary"
                  }`}
                >
                  {mood.mixes}
                </span>
                <span className="font-poster text-[30px] leading-[0.92]">
                  {mood.word}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="charts-heading">
        <div className="flex items-end gap-3">
          <h2 id="charts-heading" className="font-poster text-[34px]">
            CHARTS
          </h2>
          <p className="pb-[5px] font-mono text-xs tracking-[1.5px] text-text-tertiary">
            — TOP 5 THIS WEEK
          </p>
        </div>
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {chartEntries.map((entry) => (
            <li key={entry.index}>
              <article className="flex items-center gap-4 py-3.5 lg:gap-5">
                <span
                  aria-hidden
                  className="font-poster text-[40px] text-text-tertiary"
                >
                  {entry.index}
                </span>
                <Image
                  src={entry.cover}
                  alt=""
                  width={60}
                  height={60}
                  className="size-[60px] rounded-[2px] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
                  <h3 className="font-poster text-xl">{entry.title}</h3>
                  <MetaRow
                    parts={[entry.curator, { platform: entry.platform }]}
                    className="text-text-secondary"
                  />
                </div>
                <div className="flex w-[110px] shrink-0 flex-col items-end gap-[3px]">
                  <p className="font-mono text-[15px] tracking-[0.5px]">{entry.plays}</p>
                  <p className="font-mono text-[9px] tracking-[2px] text-text-tertiary">
                    PLAYS
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

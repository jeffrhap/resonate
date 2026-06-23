import { FeedRowsSkeleton, MediaCardSkeleton } from "@/components/skeletons";

export default function SearchLoading() {
  return (
    <div className="flex flex-col gap-8 px-[18px] py-5 lg:px-14 lg:py-[26px]">
      <div aria-hidden className="h-12 animate-pulse rounded-lg bg-surface" />
      <div className="hidden gap-6 lg:flex">
        <MediaCardSkeleton />
        <MediaCardSkeleton />
        <MediaCardSkeleton />
      </div>
      <FeedRowsSkeleton rows={4} />
    </div>
  );
}

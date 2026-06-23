// Shimmer skeletons from the EMPTY & LOADING board: feed list rows and a
// media card.
export const FeedRowsSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div aria-hidden className="flex animate-pulse flex-col gap-5">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-4">
        <span className="size-6 rounded-[5px] bg-surface-hover" />
        <span className="size-14 rounded-lg bg-surface-raised" />
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="h-3.5 w-full rounded-[5px] bg-surface-hover" />
          <span className="h-[11px] w-[150px] rounded-[5px] bg-surface-raised" />
        </span>
      </div>
    ))}
  </div>
);

export const MediaCardSkeleton = () => (
  <div aria-hidden className="flex w-full max-w-[300px] animate-pulse flex-col gap-3">
    <span className="h-[200px] rounded-[10px] bg-surface-raised" />
    <span className="h-4 w-full rounded-[5px] bg-surface-hover" />
    <span className="h-3 w-[120px] rounded-[5px] bg-surface-raised" />
  </div>
);

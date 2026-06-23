"use client";

import Link from "next/link";
import { InlineSignInWall } from "@/components/auth-gate";
import { useAuth } from "@/lib/auth";

export type CrateRailItem = {
  id: string;
  title: string;
  meta: string;
  duration: string;
  spineColor: string;
};

// Home's "THE CRATE" sidebar rail. The saved list is personal, so signed-out
// visitors get the inline sign-in wall instead (design.pen · INLINE SIGN-IN WALL).
// Items come from the server (dal/crate.getCrateRail) via the home page.
export const HomeCrateRail = ({
  count,
  items,
}: {
  count: number;
  items: CrateRailItem[];
}) => {
  const { signedIn } = useAuth();

  return (
    <section aria-labelledby="crate-heading">
      <div className="flex items-center justify-between pb-3.5">
        <h2 id="crate-heading" className="font-poster text-[21px] tracking-[0.5px]">
          THE CRATE
        </h2>
        <p className="font-mono text-[11px] font-medium tracking-[1px] text-accent">
          {signedIn ? `${count} SAVED` : "LOCKED"}
        </p>
      </div>
      {signedIn ? (
        items.length > 0 ? (
          <ul className="divide-y divide-border border-y border-border">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/playlist/${item.id}`}
                  className="flex items-center gap-3 py-[11px] transition-opacity hover:opacity-80"
                >
                  <span aria-hidden className="h-9 w-1.5" style={{ backgroundColor: item.spineColor }} />
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <p className="text-[13.5px] font-semibold">{item.title}</p>
                    <p className="font-mono text-[10px] font-medium tracking-[0.6px] text-text-tertiary">
                      {item.meta}
                    </p>
                  </div>
                  {item.duration && (
                    <p className="font-mono text-[11px] font-medium text-text-secondary">
                      {item.duration}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-y border-border py-4 font-mono text-[11px] tracking-[0.8px] text-text-tertiary">
            NOTHING SAVED YET — BOOKMARK A PLAYLIST TO START YOUR CRATE.
          </p>
        )
      ) : (
        <InlineSignInWall />
      )}
    </section>
  );
};

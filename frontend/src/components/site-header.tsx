import Link from "next/link";
import { AudioLines, Search } from "lucide-react";
import { HeaderAccount } from "@/components/header-account";
import { NavLink } from "@/components/nav-link";
import { NotificationsMenu } from "@/components/notifications-menu";
import {
  getNotificationsForUser,
  getUnreadNotificationCount,
} from "@/lib/dal/notifications";
import { getCurrentUser } from "@/lib/dal/user";
import { LIVE_SESSIONS_ENABLED } from "@/lib/flags";

const NAV_ITEMS = [
  { href: "/", label: "HOME" },
  { href: "/discover", label: "DISCOVER" },
  { href: "/friends", label: "FRIENDS" },
  { href: "/crate", label: "CRATE" },
];

const Brand = ({ size = "lg" }: { size?: "sm" | "lg" }) => (
  <Link href="/" className="flex items-center gap-2.5">
    <span
      className={`flex items-center justify-center rounded-[7px] bg-linear-135 from-accent to-[#ff8a3d] text-white ${
        size === "lg" ? "size-8" : "size-[27px]"
      }`}
    >
      <AudioLines size={size === "lg" ? 18 : 15} strokeWidth={2.25} />
    </span>
    <span className="flex flex-col gap-px">
      <span
        className={`font-poster tracking-[0.5px] text-text-primary ${
          size === "lg" ? "text-[21px] leading-none" : "text-lg"
        }`}
      >
        RESONATE
      </span>
      {size === "lg" && (
        <span className="font-mono text-[8px] tracking-[2px] text-text-tertiary">
          PLAYLISTS · LIVESETS · MIXES
        </span>
      )}
    </span>
  </Link>
);

export const SiteHeader = async () => {
  const viewer = await getCurrentUser();
  const [unread, recent] = viewer
    ? await Promise.all([
        getUnreadNotificationCount(viewer.id),
        getNotificationsForUser(viewer.id),
      ])
    : [0, []];
  const bell = viewer ? (
    <NotificationsMenu items={recent.slice(0, 8)} unread={unread} />
  ) : null;

  return (
    <header>
      {/* Desktop masthead */}
      <div className="hidden flex-col gap-4 px-14 pt-[22px] lg:flex">
        <div className="flex items-center justify-between">
          <Brand />
          <nav aria-label="Primary" className="flex items-center gap-7">
            {NAV_ITEMS.map(({ href, label }) => (
              <NavLink
                key={href}
                href={href}
                className="font-mono text-[12.5px] tracking-[1.5px]"
                activeClassName="font-bold text-accent"
                inactiveClassName="font-medium text-text-secondary hover:text-text-primary"
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            {LIVE_SESSIONS_ENABLED && (
              <p className="flex items-center gap-[7px] font-mono text-[11px] font-medium tracking-[0.8px] text-accent">
                <span aria-hidden className="size-[7px] rounded-full bg-accent" />
                6 ON AIR
              </p>
            )}
            {bell}
            <HeaderAccount variant="desktop" />
          </div>
        </div>
        <div aria-hidden className="h-px w-full bg-border" />
      </div>

      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-[18px] py-3.5 lg:hidden">
        <Brand size="sm" />
        <div className="flex items-center gap-3.5">
          <Link
            href="/search"
            aria-label="Search"
            className="text-text-secondary transition-colors hover:text-text-primary"
          >
            <Search size={20} />
          </Link>
          {bell}
          <HeaderAccount variant="mobile" />
        </div>
      </div>
    </header>
  );
};

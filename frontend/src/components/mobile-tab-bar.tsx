"use client";

import { usePathname } from "next/navigation";
import { Compass, House, Library, Users } from "lucide-react";
import { NavLink } from "@/components/nav-link";

const TABS = [
  { href: "/", label: "HOME", Icon: House },
  { href: "/discover", label: "DISCOVER", Icon: Compass },
  { href: "/friends", label: "FRIENDS", Icon: Users },
  { href: "/crate", label: "CRATE", Icon: Library },
];

// Full-screen mobile flows (host session, playlist edit) drop the tab bar in
// the design — they pin their own actions to the bottom edge.
const HIDDEN_ON = ["/session/host", "/playlist/edit"];

export const MobileTabBar = () => {
  const pathname = usePathname();
  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 flex items-start justify-between border-t border-border bg-surface px-[30px] pt-3 pb-[26px] lg:hidden"
    >
      {TABS.map(({ href, label, Icon }) => (
        <NavLink
          key={href}
          href={href}
          className="flex flex-col items-center gap-1.5 font-mono text-[9px] font-medium tracking-[0.8px]"
          activeClassName="text-accent"
          inactiveClassName="text-text-tertiary"
        >
          <Icon size={22} strokeWidth={1.75} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
};

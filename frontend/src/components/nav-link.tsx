"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  className?: string;
  activeClassName: string;
  inactiveClassName?: string;
  children: React.ReactNode;
};

export const NavLink = ({
  href,
  className = "",
  activeClassName,
  inactiveClassName = "",
  children,
}: NavLinkProps) => {
  const pathname = usePathname();
  // The live Session room belongs to the Home flow in the design
  const isActive =
    href === "/"
      ? pathname === "/" || pathname.startsWith("/session")
      : pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`${className} ${isActive ? activeClassName : inactiveClassName}`.trim()}
    >
      {children}
    </Link>
  );
};

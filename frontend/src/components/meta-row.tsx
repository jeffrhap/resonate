import { Fragment } from "react";
import Link from "next/link";
import { platformLabel, platformTextClass, type Platform } from "@/lib/data";

type MetaPart =
  | string
  | { platform: Platform }
  | { label: string; href: string };

type MetaRowProps = {
  parts: MetaPart[];
  className?: string;
};

export const MetaRow = ({ parts, className = "" }: MetaRowProps) => {
  // Drop empty string parts (e.g. an unknown duration) so they don't leave a
  // dangling "·" separator.
  const visible = parts.filter((part) => typeof part !== "string" || part.trim() !== "");
  return (
    <p
      className={`flex flex-wrap items-center gap-1.5 font-mono text-[11px] tracking-[0.8px] text-text-tertiary ${className}`.trim()}
    >
      {visible.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden>·</span>}
          {typeof part === "string" ? (
            <span>{part}</span>
          ) : "platform" in part ? (
            <span className={platformTextClass[part.platform]}>
              {platformLabel[part.platform]}
            </span>
          ) : (
            <Link
              href={part.href}
              className="transition-colors hover:text-text-primary"
            >
              {part.label}
            </Link>
          )}
        </Fragment>
      ))}
    </p>
  );
};

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type MenuItem = {
  icon: LucideIcon;
  label: string;
  destructive?: boolean;
  onSelect?: () => void;
  href?: string;
};

type ActionMenuProps = {
  label: string;
  trigger: React.ReactNode;
  triggerClassName?: string;
  /** Item groups — a divider is rendered between groups. */
  groups: MenuItem[][];
  /** Optional identity/context block shown above the items. */
  header?: React.ReactNode;
};

// Desktop: anchored dropdown (right-aligned). Mobile: bottom sheet.
// Matches the Profile Menu / Overflow Menu overlays in design.pen.
export const ActionMenu = ({
  label,
  trigger,
  triggerClassName = "",
  groups,
  header,
}: ActionMenuProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const select = (item: MenuItem) => {
    setOpen(false);
    item.onSelect?.();
  };

  const itemRows = (itemClass: string) =>
    groups.map((group, gi) => (
      <ul key={gi} className={gi > 0 ? "border-t border-border" : ""}>
        {group.map((item) => {
          const itemClasses = `flex w-full items-center gap-3 rounded-[7px] text-left transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none ${itemClass} ${
            item.destructive ? "font-medium text-error" : "text-text-primary"
          }`;
          const content = (
            <>
              <item.icon
                size={18}
                className={item.destructive ? "text-error" : "text-text-secondary"}
              />
              {item.label}
            </>
          );
          return (
            <li key={item.label}>
              {item.href ? (
                <Link href={item.href} onClick={() => select(item)} className={itemClasses}>
                  {content}
                </Link>
              ) : (
                <button type="button" onClick={() => select(item)} className={itemClasses}>
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    ));

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        className={`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${triggerClassName}`.trim()}
      >
        {trigger}
      </button>

      {open && (
        <>
          {/* Desktop dropdown */}
          <div
            role="menu"
            className="absolute top-[calc(100%+10px)] right-0 z-[60] hidden w-[280px] rounded-xl border border-border bg-surface-raised p-1.5 shadow-[0_16px_32px_rgba(0,0,0,0.4)] lg:block"
          >
            {header && (
              <div className="border-b border-border px-2.5 pt-2 pb-3">{header}</div>
            )}
            {itemRows("px-3 py-2.5 text-sm")}
          </div>

          {/* Mobile bottom sheet */}
          <div className="fixed inset-0 z-[60] lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute inset-0 cursor-default bg-black/50"
            />
            <div
              role="menu"
              className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[20px] border-t border-border bg-surface-raised pb-[max(10px,env(safe-area-inset-bottom))]"
            >
              <div aria-hidden className="flex justify-center pt-2.5 pb-1">
                <span className="h-1 w-10 rounded-full bg-border" />
              </div>
              {header && (
                <div className="border-b border-border px-[18px] pt-2 pb-3">{header}</div>
              )}
              <div className="px-2.5 py-1.5">{itemRows("px-3 py-3 text-[15px]")}</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

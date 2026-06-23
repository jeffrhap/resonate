"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

// Desktop: centered modal over a blurred scrim. Mobile: bottom sheet with a
// grabber — mirrors the overlay pairs in the design's Overlays & Menus section.
export const Dialog = ({ open, onClose, title, subtitle, footer, children }: DialogProps) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-end justify-center lg:items-center"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/60 lg:backdrop-blur-[6px]"
      />
      <div className="relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[20px] border-t border-border bg-surface-raised lg:w-[480px] lg:rounded-2xl lg:border lg:shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
        <div aria-hidden className="flex justify-center pt-2.5 pb-1 lg:hidden">
          <span className="h-1 w-10 rounded-full bg-border" />
        </div>
        <header className="flex items-start justify-between gap-3 px-5 pt-2 pb-4 lg:pt-[18px]">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-lg font-bold text-text-primary">{title}</h2>
            {subtitle && (
              <p className="font-mono text-[11px] text-text-tertiary">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="mt-1 shrink-0 text-text-tertiary transition-colors hover:text-text-primary"
          >
            <X size={18} />
          </button>
        </header>
        <div aria-hidden className="h-px shrink-0 bg-border" />
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <>
            <div aria-hidden className="h-px shrink-0 bg-border" />
            <footer className="flex flex-col gap-2 px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))] lg:flex-row lg:items-center lg:justify-end lg:gap-2.5">
              {footer}
            </footer>
          </>
        )}
      </div>
    </div>
  );
};

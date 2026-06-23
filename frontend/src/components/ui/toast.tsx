"use client";

import { Check, TriangleAlert, WifiOff, X, type LucideIcon } from "lucide-react";

export type ToastVariant = "success" | "error" | "offline";

const variants: Record<ToastVariant, { Icon: LucideIcon; icon: string; circle: string }> = {
  success: { Icon: Check, icon: "text-success", circle: "bg-success-soft" },
  error: { Icon: TriangleAlert, icon: "text-error", circle: "bg-error-soft" },
  offline: { Icon: WifiOff, icon: "text-warning", circle: "bg-warning-soft" },
};

// Toast spec from the ERRORS & EDGE CASES board: 420px, raised surface,
// 34px tinted icon circle, dismissable.
export const Toast = ({
  variant,
  title,
  sub,
  onDismiss,
}: {
  variant: ToastVariant;
  title: string;
  sub: string;
  onDismiss: () => void;
}) => {
  const { Icon, icon, circle } = variants[variant];
  return (
    <div
      role="status"
      className="fixed right-4 bottom-24 z-[80] flex w-[min(420px,calc(100vw-32px))] items-center gap-3 rounded-xl border border-border bg-surface-raised px-4 py-3.5 shadow-[0_16px_32px_rgba(0,0,0,0.4)] lg:right-6 lg:bottom-6"
    >
      <span className={`flex size-[34px] shrink-0 items-center justify-center rounded-full ${circle}`}>
        <Icon size={16} className={icon} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[13px] font-semibold text-text-primary">{title}</p>
        <p className="font-mono text-[11px] text-text-tertiary">{sub}</p>
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        className="shrink-0 text-text-tertiary transition-colors hover:text-text-primary"
      >
        <X size={16} />
      </button>
    </div>
  );
};

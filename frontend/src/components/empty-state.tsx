import type { LucideIcon } from "lucide-react";

// Empty-state pattern from the EMPTY & LOADING board: icon in a 64px raised
// circle, poster headline, short body, optional CTA/chips below.
export const EmptyState = ({
  icon: Icon,
  headline,
  body,
  children,
  className = "",
}: {
  icon: LucideIcon;
  headline: string;
  body: string;
  children?: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`flex flex-col items-center justify-center gap-4 rounded-[14px] border border-border bg-surface px-6 py-16 text-center ${className}`.trim()}
  >
    <span className="flex size-16 items-center justify-center rounded-full bg-surface-raised">
      <Icon size={26} aria-hidden className="text-text-secondary" />
    </span>
    <h2 className="font-poster text-[26px] text-text-primary">{headline}</h2>
    <p className="max-w-[300px] text-sm leading-[1.5] text-text-secondary">{body}</p>
    {children}
  </div>
);

import { TriangleAlert } from "lucide-react";

// Full-page fallback from the ERRORS & EDGE CASES board.
export const ErrorPanel = ({
  title,
  body,
  code,
  children,
}: {
  title: string;
  body: string;
  code: string;
  children: React.ReactNode;
}) => (
  <div className="flex min-h-[70vh] items-center justify-center px-[18px] py-10 lg:px-14">
    <div className="flex w-full max-w-[760px] flex-col items-center gap-5 rounded-[14px] bg-surface px-6 py-16 text-center">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-error-soft">
        <TriangleAlert size={32} aria-hidden className="text-error" />
      </span>
      <h1 className="font-poster text-[32px] text-text-primary">{title}</h1>
      <p className="max-w-[520px] font-mono text-[13px] leading-[1.5] text-text-secondary">
        {body}
      </p>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">{children}</div>
      <p className="pt-2 font-mono text-[11px] tracking-[1px] text-text-tertiary">{code}</p>
    </div>
  </div>
);

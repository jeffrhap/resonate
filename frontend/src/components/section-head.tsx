type SectionHeadProps = {
  label: string;
  meta?: React.ReactNode;
  className?: string;
};

export const SectionHead = ({ label, meta, className = "" }: SectionHeadProps) => (
  <div className={`flex items-center justify-between ${className}`.trim()}>
    <h2 className="font-mono text-[13px] font-semibold tracking-[2px] text-text-primary">
      {label}
    </h2>
    {meta && (
      <p className="font-mono text-[11px] font-medium tracking-[1.5px] text-text-tertiary">
        {meta}
      </p>
    )}
  </div>
);

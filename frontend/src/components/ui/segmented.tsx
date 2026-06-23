"use client";

import type { LucideIcon } from "lucide-react";

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type SegmentedProps<T extends string> = {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const Segmented = <T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="flex gap-1 rounded-lg border border-border bg-surface p-[3px]"
  >
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => onChange(option.value)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 font-mono text-[10.5px] tracking-[0.8px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
            selected
              ? "bg-accent font-semibold text-white"
              : "font-medium text-text-secondary hover:text-text-primary"
          }`}
        >
          {option.icon && <option.icon size={12} aria-hidden />}
          {option.label}
        </button>
      );
    })}
  </div>
);

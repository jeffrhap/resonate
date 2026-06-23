"use client";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  /** Checked track color — the host "friends can add" switch is green. */
  tone?: "accent" | "success";
};

export const Toggle = ({ checked, onChange, label, disabled, tone = "accent" }: ToggleProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`h-[26px] w-11 shrink-0 rounded-full p-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45 ${
      checked ? (tone === "success" ? "bg-success" : "bg-accent") : "bg-surface-hover"
    }`}
  >
    <span
      aria-hidden
      className={`block size-5 rounded-full bg-white transition-transform ${
        checked ? "translate-x-[18px]" : ""
      }`}
    />
  </button>
);

import { CircleAlert } from "lucide-react";

type FieldProps = {
  label: string;
  id: string;
  error?: string;
  helper?: string;
} & React.ComponentProps<"input">;

// Form field states from the INPUTS & FORMS board: default, focus (accent ring),
// error (red border + helper), neutral helper, disabled (45% opacity).
export const Field = ({ label, id, error, helper, disabled, className = "", ...props }: FieldProps) => (
  <div className={`flex flex-col gap-2 ${disabled ? "opacity-45" : ""}`.trim()}>
    <label
      htmlFor={id}
      className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary uppercase"
    >
      {label}
    </label>
    <input
      id={id}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`w-full rounded-lg border bg-surface px-3.5 py-[11px] text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary ${
        error
          ? "border-error focus:ring-[3px] focus:ring-error-soft"
          : "border-border focus:border-accent focus:ring-[3px] focus:ring-accent-soft"
      } ${className}`.trim()}
      {...props}
    />
    {error && (
      <p
        id={`${id}-error`}
        className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.3px] text-error"
      >
        <CircleAlert size={13} aria-hidden />
        {error}
      </p>
    )}
    {!error && helper && <p className="text-xs text-text-tertiary">{helper}</p>}
  </div>
);

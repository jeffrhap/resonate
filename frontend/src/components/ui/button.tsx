import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "icon";
type ButtonSize = "sm" | "md";

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
} & React.ComponentProps<"button">;

// State treatments lifted from the BUTTONS & CONTROLS board in design.pen:
// hover #ff6680 / pressed #e03a59 for primary, #f7616e / #d32f3d for destructive,
// focus = 2px offset ring, loading = three dots. Disabled: filled variants go
// surface-raised at 70%, the rest fade to 45%.
const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "rounded-[2px] bg-accent font-semibold text-white hover:bg-[#ff6680] active:bg-[#e03a59] focus-visible:outline-accent",
  secondary:
    "rounded-[2px] border border-border font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary focus-visible:outline-accent",
  ghost:
    "font-semibold text-text-secondary hover:text-text-primary active:text-accent focus-visible:outline-accent",
  destructive:
    "rounded-[2px] bg-error font-bold text-white hover:bg-[#f7616e] active:bg-[#d32f3d] focus-visible:outline-error",
  icon: "rounded-[7px] border border-border bg-surface text-text-secondary hover:bg-surface-hover hover:text-text-primary active:border-text-tertiary focus-visible:outline-accent",
};

const disabledClasses: Record<ButtonVariant, string> = {
  primary: "disabled:bg-surface-raised disabled:text-text-tertiary disabled:opacity-70",
  destructive: "disabled:bg-surface-raised disabled:text-text-tertiary disabled:opacity-70",
  secondary: "disabled:text-text-tertiary disabled:opacity-45",
  ghost: "disabled:text-text-tertiary disabled:opacity-45",
  icon: "disabled:text-text-tertiary disabled:opacity-45",
};

const sizeClasses: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: { sm: "px-[13px] py-2 text-[11px]", md: "px-[18px] py-[11px] text-xs" },
  secondary: { sm: "px-[13px] py-2 text-[11px]", md: "px-[18px] py-[11px] text-xs" },
  destructive: { sm: "px-[13px] py-2 text-[11px]", md: "px-[18px] py-[11px] text-xs" },
  ghost: { sm: "text-[11px]", md: "text-xs" },
  icon: { sm: "size-[30px]", md: "size-[34px]" },
};

const baseClasses = (variant: ButtonVariant, size: ButtonSize) =>
  `inline-flex items-center justify-center gap-2 font-mono tracking-[1px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${variantClasses[variant]} ${sizeClasses[variant][size]}`;

const Dots = () => (
  <span aria-hidden className="flex items-center gap-[5px]">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="size-1.5 animate-pulse rounded-full bg-current"
        style={{ animationDelay: `${i * 150}ms` }}
      />
    ))}
  </span>
);

export const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) => (
  <button
    type="button"
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={`${baseClasses(variant, size)} ${
      loading ? "" : `disabled:pointer-events-none ${disabledClasses[variant]}`
    } ${className}`.trim()}
    {...props}
  >
    {loading ? <Dots /> : children}
  </button>
);

type ButtonLinkProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
} & React.ComponentProps<typeof Link>;

export const ButtonLink = ({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonLinkProps) => (
  <Link className={`${baseClasses(variant, size)} ${className}`.trim()} {...props} />
);

import { Check, Plus } from "lucide-react";

// SELECTION spec from the BUTTONS & CONTROLS board: 26px circle, accent fill +
// white check when selected, plain border ring (or plus, for add-style lists)
// when not.
export const CheckCircle = ({
  checked,
  fallback = "ring",
}: {
  checked: boolean;
  fallback?: "ring" | "plus";
}) =>
  checked ? (
    <span
      aria-hidden
      className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-accent"
    >
      <Check size={14} className="text-white" />
    </span>
  ) : fallback === "plus" ? (
    <span
      aria-hidden
      className="flex size-[26px] shrink-0 items-center justify-center rounded-full border border-border text-text-tertiary"
    >
      <Plus size={14} />
    </span>
  ) : (
    <span aria-hidden className="size-[26px] shrink-0 rounded-full border border-border" />
  );

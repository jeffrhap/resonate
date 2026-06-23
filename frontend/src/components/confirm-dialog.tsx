"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  subtitle?: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
};

// Destructive confirmation — CONFIRM overlay in design.pen (desktop modal /
// mobile bottom sheet with stacked full-width actions).
export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  subtitle,
  body,
  confirmLabel,
  cancelLabel = "CANCEL",
  loading,
}: ConfirmDialogProps) => (
  <Dialog
    open={open}
    onClose={onClose}
    title={title}
    subtitle={subtitle}
    footer={
      <>
        <Button variant="destructive" loading={loading} onClick={onConfirm} className="lg:order-2">
          {confirmLabel}
        </Button>
        <Button variant="secondary" onClick={onClose} className="lg:order-1">
          {cancelLabel}
        </Button>
      </>
    }
  >
    <div className="flex gap-2.5">
      <TriangleAlert size={18} aria-hidden className="mt-0.5 shrink-0 text-error" />
      <p className="text-[13px] leading-[1.45] text-text-secondary">{body}</p>
    </div>
  </Dialog>
);

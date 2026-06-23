"use client";

import { useState } from "react";
import { Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";

export const SessionActions = ({ className = "" }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  const [ending, setEnding] = useState(false);

  const endSession = () => {
    setEnding(true);
    setTimeout(() => {
      setEnding(false);
      setOpen(false);
    }, 900);
  };

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)} className={className}>
        <Square size={13} aria-hidden fill="currentColor" />
        END SESSION
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={endSession}
        loading={ending}
        title="End session?"
        subtitle="NIGHT DRIVES — LIVE FOR 42M"
        body="24 people are listening. Ending the session disconnects everyone — the recap is saved to your profile."
        confirmLabel="END FOR EVERYONE"
        cancelLabel="KEEP PLAYING"
      />
    </>
  );
};

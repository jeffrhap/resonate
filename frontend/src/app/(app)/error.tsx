"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorPanel } from "@/components/error-panel";

export default function AppError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorPanel
      title="Something went wrong"
      body="We couldn't load this page — this one's on us. Give it another try in a moment."
      code="ERROR 500 · RESONATE"
    >
      <Button onClick={() => unstable_retry()}>
        <RotateCw size={13} aria-hidden />
        TRY AGAIN
      </Button>
      <ButtonLink href="/" variant="secondary">
        GO HOME
      </ButtonLink>
    </ErrorPanel>
  );
}

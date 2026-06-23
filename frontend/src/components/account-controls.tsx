"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { connectSoundCloud, disconnectAccount } from "@/app/actions/accounts";

// Interactive controls for the SoundCloud card (the only honor-system link).
// YouTube has no controls here — it follows the Google sign-in.

export const ConnectSoundCloudButton = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setOpen(false);
    setError(null);
  };

  const connect = () =>
    startTransition(async () => {
      setError(null);
      const res = await connectSoundCloud({ profileUrl: url });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setUrl("");
      setOpen(false);
      router.refresh();
    });

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        CONNECT
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Connect SoundCloud"
        subtitle="Paste your profile URL to link your handle — no sign-in required."
        footer={
          <>
            <Button loading={pending} disabled={!url.trim()} onClick={connect} className="lg:order-2">
              CONNECT
            </Button>
            <Button variant="secondary" onClick={close} className="lg:order-1">
              CANCEL
            </Button>
          </>
        }
      >
        <Field
          label="Profile URL"
          id="soundcloud-url"
          placeholder="https://soundcloud.com/yourname"
          value={url}
          error={error ?? undefined}
          onChange={(e) => {
            setUrl(e.target.value);
            setError(null);
          }}
        />
      </Dialog>
    </>
  );
};

export const DisconnectSoundCloudButton = () => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const disconnect = () =>
    startTransition(async () => {
      await disconnectAccount({ platform: "soundcloud" });
      router.refresh();
    });

  return (
    <Button
      variant="secondary"
      size="sm"
      loading={pending}
      onClick={disconnect}
      className="border-error/50 text-error hover:bg-error-soft hover:text-error"
    >
      DISCONNECT
    </Button>
  );
};

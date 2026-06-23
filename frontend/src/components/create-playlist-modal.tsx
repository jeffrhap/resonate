"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe, ImagePlus, Lock, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { coverSwatches } from "@/lib/data";
import { createPlaylist } from "@/app/actions/playlists";

// `existingNames` comes from the crate page (server) for instant duplicate
// feedback; the action re-checks server-side. Visibility is presentational for
// the POC (playlists have no visibility column yet).
export const CreatePlaylistModal = ({ existingNames = [] }: { existingNames?: string[] }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [cover, setCover] = useState(0);
  const [visibility, setVisibility] = useState<"private" | "friends" | "public">("private");
  const [serverError, setServerError] = useState<string | null>(null);
  const [creating, startCreating] = useTransition();

  const nameTaken = existingNames.some(
    (n) => n.toLowerCase() === name.trim().toLowerCase(),
  );
  const error = nameTaken ? "You already have a playlist with this name." : serverError ?? undefined;

  const close = () => {
    setOpen(false);
    setServerError(null);
  };

  const create = () =>
    startCreating(async () => {
      setServerError(null);
      const result = await createPlaylist({
        name: name.trim(),
        spineColor: coverSwatches[cover],
      });
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      close();
      setName("");
      router.push(`/playlist/${result.id}/edit`);
    });

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={13} aria-hidden />
        NEW PLAYLIST
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="New playlist"
        subtitle="Lives in your Crate — tracks can come from any platform."
        footer={
          <>
            <Button
              loading={creating}
              disabled={!name.trim() || nameTaken}
              onClick={create}
              className="lg:order-2"
            >
              <Plus size={13} aria-hidden />
              CREATE PLAYLIST
            </Button>
            <Button variant="secondary" onClick={close} className="lg:order-1">
              CANCEL
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-[18px]">
          <Field
            label="Name"
            id="playlist-name"
            placeholder="Rooftop Sunset"
            value={name}
            error={error}
            onChange={(e) => {
              setName(e.target.value);
              setServerError(null);
            }}
          />

          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">
              COVER
            </p>
            <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="Cover">
              {coverSwatches.map((swatch, i) => (
                <button
                  key={swatch}
                  type="button"
                  role="radio"
                  aria-checked={cover === i}
                  aria-label={`Cover color ${i + 1}`}
                  onClick={() => setCover(i)}
                  className={`flex size-12 items-center justify-center rounded-lg transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    cover === i ? "ring-2 ring-white" : "hover:ring-1 hover:ring-border"
                  }`}
                  style={{ backgroundColor: swatch }}
                >
                  {cover === i && <Check size={16} aria-hidden className="text-white" />}
                </button>
              ))}
              <button
                type="button"
                aria-label="Upload cover image"
                className="flex size-12 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ImagePlus size={16} aria-hidden />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">
              WHO CAN SEE IT
            </p>
            <Segmented
              label="Who can see it"
              value={visibility}
              onChange={setVisibility}
              options={[
                { value: "private", label: "PRIVATE", icon: Lock },
                { value: "friends", label: "FRIENDS", icon: Users },
                { value: "public", label: "PUBLIC", icon: Globe },
              ]}
            />
          </div>
        </div>
      </Dialog>
    </>
  );
};

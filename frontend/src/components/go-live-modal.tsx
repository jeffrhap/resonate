"use client";

import { useState } from "react";
import { Globe, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@/components/ui/check-circle";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { Toggle } from "@/components/ui/toggle";
import { PlatformDots } from "@/components/platform-dots";
import { collections } from "@/lib/data";

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">{children}</p>
);

export const GoLiveModal = ({ size = "md" }: { size?: "sm" | "md" }) => {
  const [open, setOpen] = useState(false);
  const [playlist, setPlaylist] = useState(collections[0].name);
  const [roomName, setRoomName] = useState("Night Drives — Live");
  const [audience, setAudience] = useState<"friends" | "public">("friends");
  const [queueOpen, setQueueOpen] = useState(true);
  const [starting, setStarting] = useState(false);

  const close = () => {
    setOpen(false);
    setStarting(false);
  };

  const start = () => {
    setStarting(true);
    setTimeout(close, 900);
  };

  return (
    <>
      <Button size={size} onClick={() => setOpen(true)}>
        GO LIVE
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Go live"
        subtitle="Broadcast a playlist — tracks can come from any platform."
        footer={
          <>
            <Button loading={starting} onClick={start} className="lg:order-2">
              <span aria-hidden className="size-[7px] rounded-full bg-white" />
              START BROADCASTING
            </Button>
            <Button variant="secondary" onClick={close} className="lg:order-1">
              CANCEL
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-[18px]">
          <div className="flex flex-col gap-2.5">
            <GroupLabel>CHOOSE A PLAYLIST</GroupLabel>
            <ul className="flex flex-col gap-2">
              {collections.map((collection) => {
                const selected = collection.name === playlist;
                return (
                  <li key={collection.name}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPlaylist(collection.name)}
                      className={`flex w-full items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        selected
                          ? "border-accent bg-accent-soft"
                          : "border-border bg-surface hover:bg-surface-hover"
                      }`}
                    >
                      <span
                        aria-hidden
                        className="h-7 w-1.5 rounded-full"
                        style={{ backgroundColor: collection.spineColor }}
                      />
                      <span className="flex-1 text-sm font-semibold text-text-primary">
                        {collection.name}
                      </span>
                      <span className="flex items-center gap-2.5">
                        <span className="font-mono text-[10.5px] tracking-[0.8px] text-text-tertiary">
                          {collection.tracks}
                        </span>
                        <PlatformDots platforms={collection.platforms} size={6} />
                      </span>
                      <CheckCircle checked={selected} />
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-[10px] border border-dashed border-border px-3.5 py-3 text-left transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span
                    aria-hidden
                    className="flex size-7 items-center justify-center rounded-[7px] bg-accent-soft text-accent"
                  >
                    <Plus size={14} />
                  </span>
                  <span className="text-sm font-semibold text-accent">New playlist</span>
                </button>
              </li>
            </ul>
          </div>

          <Field
            label="Room name"
            id="room-name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
          />

          <div className="flex flex-col gap-2.5">
            <GroupLabel>WHO CAN JOIN</GroupLabel>
            <Segmented
              label="Who can join"
              value={audience}
              onChange={setAudience}
              options={[
                { value: "friends", label: "FRIENDS", icon: Users },
                { value: "public", label: "PUBLIC", icon: Globe },
              ]}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] font-medium text-text-primary">
                Let friends add to the queue
              </p>
              <p className="font-mono text-[10.5px] text-text-tertiary">
                Anyone in the room can queue a track
              </p>
            </div>
            <Toggle
              checked={queueOpen}
              onChange={setQueueOpen}
              label="Let friends add to the queue"
            />
          </div>
        </div>
      </Dialog>
    </>
  );
};

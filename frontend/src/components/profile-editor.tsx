"use client";

import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { initialOf } from "@/lib/format";
import { updateProfile } from "@/app/actions/profile";

// Edit form for the viewer's own profile (name / handle / bio). The avatar
// comes from Google and isn't editable here.
export const ProfileEditor = ({
  name: initialName,
  handle: initialHandle,
  bio: initialBio,
  image,
}: {
  name: string;
  handle: string;
  bio: string;
  image: string | null;
}) => {
  const [name, setName] = useState(initialName);
  const [handle, setHandle] = useState(initialHandle);
  const [bio, setBio] = useState(initialBio);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  const handleInvalid = handle !== "" && !/^[a-z0-9]{3,20}$/.test(handle);
  const canSave = Boolean(name.trim()) && handle !== "" && !handleInvalid;

  const save = () =>
    startSaving(async () => {
      setServerError(null);
      const result = await updateProfile({ name: name.trim(), handle, bio: bio.trim() });
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      // Full navigation (not router.push) so the Better Auth client session —
      // which feeds the header's ProfileMenu name/handle — refetches too.
      window.location.assign("/profile");
    });

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-[18px] py-5 lg:py-[26px]">
      <h1 className="font-poster text-[30px] lg:text-[46px]">Edit profile</h1>

      <div className="flex items-center gap-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" aria-hidden className="size-16 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-linear-135 from-accent to-brand-purple text-2xl font-bold text-white"
          >
            {initialOf(name)}
          </span>
        )}
        <p className="text-xs text-text-tertiary">
          Your photo comes from your Google account.
        </p>
      </div>

      <div className="flex flex-col gap-[18px]">
        <Field
          label="Name"
          id="profile-name"
          value={name}
          maxLength={80}
          error={name.trim() ? undefined : "Enter your name."}
          onChange={(e) => {
            setName(e.target.value);
            setServerError(null);
          }}
        />
        <Field
          label="Handle"
          id="profile-handle"
          value={handle}
          maxLength={20}
          helper="3–20 lowercase letters or numbers. Friends find you at @handle."
          error={
            handleInvalid
              ? "Handles are 3–20 lowercase letters or numbers."
              : serverError ?? undefined
          }
          onChange={(e) => {
            setHandle(e.target.value.toLowerCase().replace(/^@/, ""));
            setServerError(null);
          }}
        />
        <div className="flex flex-col gap-2">
          <label
            htmlFor="profile-bio"
            className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary uppercase"
          >
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={280}
            value={bio}
            placeholder="Crate-digger. Night drives & dub techno."
            onChange={(e) => setBio(e.target.value)}
            className="w-full resize-none rounded-lg border border-border bg-surface px-3.5 py-[11px] text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary focus:border-accent focus:ring-[3px] focus:ring-accent-soft"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 lg:justify-end">
        <ButtonLink href="/profile" variant="secondary" className="flex-1 lg:flex-none">
          CANCEL
        </ButtonLink>
        <Button
          loading={saving}
          disabled={!canSave}
          onClick={save}
          className="flex-1 lg:flex-none"
        >
          SAVE
        </Button>
      </div>
    </div>
  );
};

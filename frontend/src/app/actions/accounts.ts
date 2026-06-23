"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";
import { validateSoundCloudProfileUrl } from "@/lib/server/soundcloud";

// Connect/disconnect for the honor-system SoundCloud link. YouTube isn't here —
// it's tied to the Google sign-in (manage it from Google, not in-app).

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (error: string): Result<never> => ({ ok: false, error });

const revalidateAccounts = () => {
  revalidatePath("/connected-accounts");
  revalidatePath("/connect");
  revalidatePath("/profile");
};

const connectScSchema = z.object({ profileUrl: z.string().trim().min(1).max(300) });

export const connectSoundCloud = async (
  input: z.infer<typeof connectScSchema>,
): Promise<Result<{ username: string }>> => {
  const parsed = connectScSchema.safeParse(input);
  if (!parsed.success) return fail("Paste your SoundCloud profile URL.");
  const profile = validateSoundCloudProfileUrl(parsed.data.profileUrl);
  if (!profile) return fail("Use a SoundCloud profile URL, e.g. soundcloud.com/yourname.");
  const user = await requireUser();

  await db.connectedAccount.upsert({
    where: { userId_platform: { userId: user.id, platform: "soundcloud" } },
    update: { username: profile.username, profileUrl: profile.profileUrl },
    create: {
      userId: user.id,
      platform: "soundcloud",
      username: profile.username,
      profileUrl: profile.profileUrl,
    },
  });

  revalidateAccounts();
  return { ok: true, username: profile.username };
};

// Only SoundCloud can be disconnected in-app (YouTube follows the Google sign-in).
const disconnectSchema = z.object({ platform: z.literal("soundcloud") });

export const disconnectAccount = async (
  input: z.infer<typeof disconnectSchema>,
): Promise<Result> => {
  const parsed = disconnectSchema.safeParse(input);
  if (!parsed.success) return fail("That account can't be disconnected here.");
  const user = await requireUser();

  await db.connectedAccount.deleteMany({
    where: { userId: user.id, platform: parsed.data.platform },
  });

  revalidateAccounts();
  return { ok: true };
};

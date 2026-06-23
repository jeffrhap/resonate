"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";

// Profile mutations — same shape as playlists.ts: zod-validate → requireUser →
// authorize → write → revalidatePath, errors back as { ok: false, error }.

type Result = { ok: true } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80, "Name is too long."),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]{3,20}$/, "Handles are 3–20 lowercase letters or numbers."),
  bio: z.string().trim().max(280, "Bio is too long (280 max)."),
});

export const updateProfile = async (
  input: z.infer<typeof profileSchema>,
): Promise<Result> => {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success)
    return fail(parsed.error.issues[0]?.message ?? "Invalid input.");
  const user = await requireUser();

  const { name, handle, bio } = parsed.data;
  const taken = await db.user.findFirst({
    where: { handle, NOT: { id: user.id } },
    select: { id: true },
  });
  if (taken) return fail("That handle is already taken.");

  await db.user.update({
    where: { id: user.id },
    data: { name, handle, bio: bio || null },
  });
  revalidatePath("/profile");
  revalidatePath("/settings");
  return { ok: true };
};

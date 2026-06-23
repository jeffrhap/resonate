"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-server";
import { db } from "@/lib/db";

type Result = { ok: true } | { ok: false; error: string };

export const markAllNotificationsRead = async (): Promise<Result> => {
  const user = await requireUser();
  await db.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/notifications");
  return { ok: true };
};

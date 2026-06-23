import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";

// Legacy shim: the mock app had a single flat /playlist page. Pages not yet
// migrated (profiles, mock notifications) still link here — send them to the
// newest real playlist. Remove once M3 wires those pages.
export default async function LegacyPlaylistPage() {
  const latest = await db.playlist.findFirst({
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (!latest) notFound();
  redirect(`/playlist/${latest.id}`);
}

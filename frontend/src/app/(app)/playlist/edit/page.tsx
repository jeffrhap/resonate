import { redirect } from "next/navigation";

// Legacy shim: the flat /playlist/edit mock route. Editing is per-playlist now.
export default function LegacyPlaylistEditPage() {
  redirect("/playlist");
}

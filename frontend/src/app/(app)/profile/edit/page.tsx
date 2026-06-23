import type { Metadata } from "next";
import { ProfileEditor } from "@/components/profile-editor";
import { requireUser } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Edit profile",
};

export default async function ProfileEditPage() {
  const user = await requireUser(); // guests → /welcome
  return (
    <ProfileEditor
      name={user.name}
      handle={user.handle ?? ""}
      bio={user.bio ?? ""}
      image={user.image ?? null}
    />
  );
}

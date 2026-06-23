"use client";

import { useRouter } from "next/navigation";
import {
  Box,
  LifeBuoy,
  Link2,
  LogOut,
  Palette,
  Settings,
  User,
} from "lucide-react";
import { ActionMenu } from "@/components/ui/action-menu";
import { useAuth, type AuthUser } from "@/lib/auth";

const initialOf = (name?: string | null) =>
  (name?.trim()?.[0] ?? "?").toUpperCase();

const Avatar = ({
  user,
  className,
}: {
  user: AuthUser;
  className: string;
}) =>
  user.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={user.image}
      alt=""
      aria-hidden
      className={`rounded-full object-cover ${className}`}
    />
  ) : (
    <span
      aria-hidden
      className={`flex items-center justify-center rounded-full bg-linear-135 from-accent to-brand-purple font-bold text-white ${className}`}
    >
      {initialOf(user.name)}
    </span>
  );

const Identity = ({ user }: { user: AuthUser }) => (
  <div className="flex items-center gap-3">
    <Avatar user={user} className="size-11 text-lg" />
    <div className="flex flex-col gap-0.5">
      <p className="text-[15px] font-semibold text-text-primary">{user.name}</p>
      {user.handle && (
        <p className="font-mono text-[11px] text-text-tertiary">@{user.handle}</p>
      )}
    </div>
  </div>
);

export const ProfileMenu = ({ size = "lg" }: { size?: "sm" | "lg" }) => {
  const router = useRouter();
  const { user, signOut } = useAuth();

  if (!user) return null;

  return (
    <ActionMenu
      label="Your profile"
      triggerClassName="rounded-full"
      trigger={
        <Avatar
          user={user}
          className={size === "lg" ? "size-9 text-sm" : "size-7 text-xs"}
        />
      }
      header={<Identity user={user} />}
      groups={[
        [
          { icon: User, label: "Profile", href: "/profile" },
          { icon: Box, label: "Your Crate", href: "/crate" },
          { icon: Link2, label: "Connected accounts", href: "/connected-accounts" },
          { icon: Settings, label: "Settings", href: "/settings" },
          { icon: Palette, label: "Appearance", href: "/settings" },
          { icon: LifeBuoy, label: "Help & feedback" },
        ],
        [
          {
            icon: LogOut,
            label: "Log out",
            destructive: true,
            onSelect: () => {
              void signOut();
              router.push("/");
            },
          },
        ],
      ]}
    />
  );
};

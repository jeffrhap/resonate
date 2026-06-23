import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { LogOutButton } from "@/components/log-out-button";
import { SettingsToggle } from "@/components/settings-toggle";
import { getCurrentUser } from "@/lib/dal/user";

export const metadata: Metadata = {
  title: "Settings",
};

const SettingsGroup = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <section aria-label={label} className="flex flex-col gap-2.5">
    <h2 className="font-mono text-[10.5px] tracking-[1.5px] text-text-tertiary">{label}</h2>
    <div className="divide-y divide-border rounded-xl border border-border bg-surface">
      {children}
    </div>
  </section>
);

const Row = ({
  label,
  sub,
  children,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between gap-4 px-[18px] py-[15px] lg:px-[22px] lg:py-[17px]">
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="text-sm font-medium text-text-primary">{label}</p>
      {sub && <p className="font-mono text-[10.5px] text-text-tertiary">{sub}</p>}
    </div>
    <div className="flex shrink-0 items-center gap-2.5">{children}</div>
  </div>
);

const NavValue = ({ value }: { value: string }) => (
  <span className="flex items-center gap-2 text-[13px] text-text-secondary">
    {value}
    <ChevronRight size={15} aria-hidden className="text-text-tertiary" />
  </span>
);

const SelectValue = ({ value }: { value: string }) => (
  <span className="flex items-center gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2 text-[13px] text-text-primary">
    {value}
    <ChevronDown size={14} aria-hidden className="text-text-tertiary" />
  </span>
);

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const initial = (user?.name?.trim()?.[0] ?? "?").toUpperCase();
  return (
    <AuthGate
      icon="settings"
      title="Sign in to manage settings"
      description="Connect your Spotify, SoundCloud and YouTube accounts and control your preferences."
    >
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-[18px] py-5 lg:py-[26px]">
      <h1 className="font-poster text-[30px] lg:text-[46px]">Settings</h1>

      <SettingsGroup label="ACCOUNT">
        <Row label="Profile" sub="Name, handle, bio">
          <Link
            href="/profile/edit"
            className="transition-opacity hover:opacity-80"
            aria-label="Edit profile"
          >
            <NavValue value={user?.name ?? ""} />
          </Link>
        </Row>
        <Row label="Email">
          <span className="text-[13px] text-text-secondary">{user?.email ?? ""}</span>
        </Row>
        <Row label="Avatar" sub="From your Google account">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt=""
              aria-hidden
              className="size-10 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-linear-135 from-accent to-brand-purple text-sm font-bold text-white"
            >
              {initial}
            </span>
          )}
        </Row>
      </SettingsGroup>

      <SettingsGroup label="CONNECTED ACCOUNTS">
        <Row label="Streaming services" sub="2 connected">
          <span className="hidden items-center gap-3 font-mono text-[10.5px] text-text-secondary sm:flex">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-spotify" />
              Spotify
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-soundcloud" />
              SoundCloud
            </span>
          </span>
          <Link
            href="/connected-accounts"
            className="flex items-center gap-1.5 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
          >
            Manage
            <ChevronRight size={15} aria-hidden />
          </Link>
        </Row>
      </SettingsGroup>

      <SettingsGroup label="PLAYBACK">
        <Row label="Audio quality">
          <SelectValue value="High" />
        </Row>
        <Row label="Crossfade">
          <SettingsToggle label="Crossfade" />
        </Row>
        <Row label="Autoplay">
          <SettingsToggle label="Autoplay" defaultChecked />
        </Row>
      </SettingsGroup>

      <SettingsGroup label="PRIVACY">
        <Row label="Default room visibility">
          <SelectValue value="Friends only" />
        </Row>
        <Row label="Show my listening activity">
          <SettingsToggle label="Show my listening activity" defaultChecked />
        </Row>
        <Row label="Allow friends to add to my queue">
          <SettingsToggle label="Allow friends to add to my queue" defaultChecked />
        </Row>
      </SettingsGroup>

      <SettingsGroup label="NOTIFICATIONS">
        <Row label="When a friend goes live">
          <SettingsToggle label="When a friend goes live" />
        </Row>
        <Row label="When someone shares with me">
          <SettingsToggle label="When someone shares with me" />
        </Row>
        <Row label="Weekly rotation digest">
          <SettingsToggle label="Weekly rotation digest" />
        </Row>
      </SettingsGroup>

      <SettingsGroup label="APPEARANCE">
        <Row label="Theme" sub="Only option for now">
          <SelectValue value="Dark" />
        </Row>
      </SettingsGroup>

      <LogOutButton />
    </div>
    </AuthGate>
  );
}

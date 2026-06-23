import type { Metadata } from "next";
import { Check, Cloud, Info, Lock, Music, Play, type LucideIcon } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { ConnectSoundCloudButton, DisconnectSoundCloudButton } from "@/components/account-controls";
import { ImportPlaylistsModal } from "@/components/import-playlists-modal";
import { requireUser } from "@/lib/auth-server";
import { getConnectedAccounts } from "@/lib/dal/accounts";
import { platformBgClass, type Platform } from "@/lib/data";

export const metadata: Metadata = {
  title: "Connected accounts",
};

const platformIcons: Record<Platform, LucideIcon> = {
  spotify: Music,
  soundcloud: Cloud,
  youtube: Play,
};

export default async function ConnectedAccountsPage() {
  const user = await requireUser();
  const accounts = await getConnectedAccounts(user.id);

  return (
    <AuthGate
      icon="settings"
      title="Sign in to manage settings"
      description="Connect your Spotify, SoundCloud and YouTube accounts and control your preferences."
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-[18px] py-5 lg:py-[26px]">
        <header className="flex flex-col gap-2.5">
          <h1 className="font-poster text-[28px] lg:text-[40px]">Connected accounts</h1>
          <p className="text-sm leading-[1.5] text-text-secondary">
            Manage the platforms your playlists pull from. A playlist can mix all of them.
          </p>
        </header>

        <ul className="flex flex-col gap-3.5">
          {accounts.map((account) => {
            const Icon = platformIcons[account.platform];
            return (
              <li
                key={account.platform}
                className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    aria-hidden
                    className={`flex size-12 shrink-0 items-center justify-center rounded-[10px] text-bg ${platformBgClass[account.platform]}`}
                  >
                    <Icon size={22} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[15px] font-semibold text-text-primary">
                        {account.name}
                      </h2>
                      {account.comingSoon ? (
                        <span className="rounded-full bg-surface-raised px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.8px] text-text-tertiary">
                          COMING SOON
                        </span>
                      ) : account.connected ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.8px] text-success">
                          <Check size={11} aria-hidden />
                          CONNECTED
                        </span>
                      ) : (
                        <span className="rounded-full bg-surface-raised px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.8px] text-text-tertiary">
                          NOT CONNECTED
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11px] tracking-[0.3px] text-text-tertiary">
                      {account.connected && account.account
                        ? `Connected as ${account.account}${account.synced ? ` · Last synced ${account.synced}` : ""}`
                        : account.description}
                    </p>
                  </div>
                  {/* SoundCloud is the only in-app connect; YouTube follows sign-in, Spotify is soon. */}
                  {!account.connected && account.platform === "soundcloud" && (
                    <ConnectSoundCloudButton />
                  )}
                </div>

                {account.connected && (
                  <div className="flex flex-col gap-3 border-t border-border pt-3.5 lg:flex-row lg:items-center lg:justify-between">
                    <p className="flex items-center gap-2 font-mono text-[10.5px] text-text-tertiary">
                      <Lock size={12} aria-hidden />
                      {account.platform === "youtube"
                        ? "Can read your playlists & playback"
                        : "Linked for sharing — playlist import coming later"}
                    </p>
                    <div className="flex items-center gap-2.5">
                      {account.importable && <ImportPlaylistsModal platformName={account.name} />}
                      {account.canDisconnect ? (
                        <DisconnectSoundCloudButton />
                      ) : (
                        <span className="font-mono text-[10px] tracking-[0.5px] text-text-tertiary">
                          MANAGED BY GOOGLE
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
          <Info size={14} aria-hidden />
          Connect at least one platform to share and go live.
        </p>
      </div>
    </AuthGate>
  );
}

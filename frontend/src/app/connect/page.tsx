import { Check, Cloud, Info, Music, Play, type LucideIcon } from "lucide-react";
import { ConnectSoundCloudButton } from "@/components/account-controls";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth-server";
import { getConnectedAccounts } from "@/lib/dal/accounts";
import { platformBgClass, type Platform } from "@/lib/data";

// Post-sign-in onboarding upsell (reachable from the welcome notification).
// YouTube is already linked via the Google sign-in; SoundCloud is an optional
// honor-system paste; Spotify is coming soon.
const platformIcons: Record<Platform, LucideIcon> = {
  spotify: Music,
  soundcloud: Cloud,
  youtube: Play,
};

export default async function ConnectPage() {
  const user = await requireUser();
  const accounts = await getConnectedAccounts(user.id);

  return (
    <div className="flex min-h-dvh flex-col justify-between gap-10 px-6 py-10 lg:items-center lg:justify-center">
      <div className="flex w-full flex-col gap-7 lg:max-w-[520px]">
        <header className="flex flex-col gap-3 lg:items-center lg:text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[1.5px] text-text-tertiary">
            STEP 2 OF 2
          </p>
          <h1 className="text-[30px] font-bold lg:font-poster lg:text-[42px] lg:font-normal">
            Connect your music
          </h1>
          <p className="text-[15px] leading-[1.5] text-text-secondary">
            Link the platforms you listen on — a playlist can mix them all.
          </p>
        </header>

        <ul className="flex flex-col gap-3">
          {accounts.map((account) => {
            const Icon = platformIcons[account.platform];
            return (
              <li
                key={account.platform}
                className={`flex items-center gap-3.5 rounded-xl border bg-surface p-4 ${
                  account.connected ? "border-success" : "border-border"
                }`}
              >
                <span
                  aria-hidden
                  className={`flex size-12 shrink-0 items-center justify-center rounded-[10px] text-bg ${platformBgClass[account.platform]}`}
                >
                  <Icon size={22} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-[15px] font-semibold text-text-primary">{account.name}</p>
                  <p className="text-[13px] text-text-secondary">{account.description}</p>
                </div>
                {account.connected ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.8px] text-success">
                    <Check size={13} aria-hidden />
                    CONNECTED
                  </span>
                ) : account.comingSoon ? (
                  <span className="rounded-full bg-surface-raised px-3 py-1.5 font-mono text-[10.5px] font-medium tracking-[0.8px] text-text-tertiary">
                    COMING SOON
                  </span>
                ) : (
                  account.platform === "soundcloud" && <ConnectSoundCloudButton />
                )}
              </li>
            );
          })}
        </ul>

        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.5px] text-text-tertiary">
          <Info size={14} aria-hidden />
          YouTube is linked from your sign-in — add more anytime in settings.
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-4 lg:max-w-[520px]">
        <ButtonLink href="/" className="w-full">
          CONTINUE
        </ButtonLink>
      </div>
    </div>
  );
}

"use client";

import { Bell, Layers, Lock, Plus, Radio, Settings, User, Users } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

// Full-page sign-in gates — design.pen · GATED CONTENT / LIVE SESSIONS / etc.
// A page (Server Component) wraps its content: <AuthGate ...>{content}</AuthGate>.
// Signed in → render the content; signed out → show the gate card instead.
//
// The icon is passed as a serializable string key (not a component) because
// these props cross the Server → Client Component boundary.
const GATE_ICONS = {
  crate: Layers,
  friends: Users,
  notifications: Bell,
  settings: Settings,
  session: Radio,
  profile: User,
} as const;

export type GateIcon = keyof typeof GATE_ICONS;

type GateCardProps = {
  icon: GateIcon;
  title: string;
  description: string;
};

const GateCard = ({ icon, title, description }: GateCardProps) => {
  const { signIn } = useAuth();
  const Icon = GATE_ICONS[icon];
  return (
    <div className="flex max-w-md flex-col items-center gap-4 text-center">
      <span
        aria-hidden
        className="flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent"
      >
        <Icon size={24} />
      </span>
      <h2 className="font-poster text-[30px] leading-tight tracking-[0.5px]">{title}</h2>
      <p className="text-sm leading-[1.5] text-text-secondary">{description}</p>
      <div className="flex flex-col items-center gap-3 pt-1">
        <ButtonLink href="/welcome">
          <Plus size={14} aria-hidden />
          CREATE ACCOUNT
        </ButtonLink>
        <Button variant="ghost" onClick={signIn}>
          LOG IN
        </Button>
      </div>
    </div>
  );
};

type AuthGateProps = GateCardProps & {
  /** Render children blurred + inert behind the card (session tune-in gate). */
  blur?: boolean;
  children: React.ReactNode;
};

export const AuthGate = ({ blur, children, ...card }: AuthGateProps) => {
  const { signedIn } = useAuth();
  if (signedIn) return <>{children}</>;

  if (blur) {
    return (
      <div className="relative">
        <div aria-hidden className="pointer-events-none select-none opacity-50 blur-md">
          {children}
        </div>
        <div className="absolute inset-0 flex items-start justify-center px-6 py-20">
          <div className="rounded-2xl border border-border bg-surface-raised/95 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm">
            <GateCard {...card} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[58vh] flex-col items-center justify-center px-6 py-16">
      <GateCard {...card} />
    </div>
  );
};

// Inline "Sign in to see more" wall — design.pen · PATTERN · INLINE SIGN-IN WALL.
// For partially gating a personal section on an otherwise public page.
export const InlineSignInWall = () => {
  const { signIn } = useAuth();
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface-raised px-5 py-7 text-center">
      <span
        aria-hidden
        className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent"
      >
        <Lock size={18} />
      </span>
      <p className="text-[15px] font-bold text-text-primary">Sign in to see more</p>
      <p className="text-[13px] leading-[1.5] text-text-secondary">
        Unlock the full feed, collections, and friend activity.
      </p>
      <div className="flex flex-col items-center gap-2.5 pt-1">
        <ButtonLink href="/welcome" size="sm">
          <Plus size={13} aria-hidden />
          CREATE ACCOUNT
        </ButtonLink>
        <Button variant="ghost" size="sm" onClick={signIn}>
          LOG IN
        </Button>
      </div>
    </div>
  );
};

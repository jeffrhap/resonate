import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

// NOTE: this is the real (Better Auth) server config. It's named `auth-server`
// for now because `lib/auth.tsx` (the client-only mock) still owns the `auth`
// name. Promote this to `lib/auth.ts` once the mock is removed during UI wiring.

const COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#FFD93D",
  "#A78BFA",
  "#F472B6",
  "#34D399",
  "#60A5FA",
  "#FB923C",
];

const pickColor = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return COLORS[Math.abs(h) % COLORS.length];
};

// Turn an email into a unique @handle, suffixing on collision.
const handleFromEmail = async (email: string) => {
  const base = (email.split("@")[0] || "user")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 20) || "user";
  let candidate = base;
  let n = 1;
  while (await db.user.findUnique({ where: { handle: candidate } })) {
    candidate = `${base}${n++}`;
  }
  return candidate;
};

// Fail loudly at boot instead of degrading: without a secret Better Auth falls
// back to a known default (session forgery), and Secure cookies derive from the
// baseURL scheme — an http URL in prod would ship the session cookie unprotected.
const requireEnv = (key: string) => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var ${key}.`);
  return value;
};

const baseURL = requireEnv("BETTER_AUTH_URL");
if (process.env.NODE_ENV === "production" && !baseURL.startsWith("https://")) {
  throw new Error("BETTER_AUTH_URL must be an https origin in production.");
}

export const auth = betterAuth({
  baseURL,
  secret: requireEnv("BETTER_AUTH_SECRET"),
  database: prismaAdapter(db, { provider: "postgresql" }),
  account: {
    // Google access/refresh tokens are encrypted at rest (a DB leak would
    // otherwise yield live, auto-refreshing YouTube credentials).
    encryptOAuthTokens: true,
  },
  socialProviders: {
    google: {
      clientId: requireEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
      // offline + consent prompt → Google returns a refresh token, which Better
      // Auth stores on the `account` row and auto-refreshes for YouTube import.
      accessType: "offline",
      prompt: "select_account consent",
      scope: ["https://www.googleapis.com/auth/youtube.readonly"],
    },
  },
  user: {
    // Mirror the app columns added to the User model so Better Auth knows about
    // them. `input: false` keeps them out of the public update-user endpoint —
    // they're written server-side only (create hooks below, actions/profile.ts).
    additionalFields: {
      handle: { type: "string", required: false, input: false },
      color: { type: "string", required: false, input: false },
      bio: { type: "string", required: false, input: false },
      isDemo: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  rateLimit: {
    // DB-backed so limits hold across instances/restarts (the default memory
    // store is per-process, useless on serverless). Counts live in RateLimit.
    enabled: true,
    storage: "database",
    modelName: "rateLimit",
  },
  databaseHooks: {
    user: {
      create: {
        // handle is NOT NULL with no DB default, so populate it before insert.
        before: async (user) => ({
          data: {
            ...user,
            handle: await handleFromEmail(user.email),
            color: pickColor(user.email),
          },
        }),
        // First real sign-in lands in an alive app: follows, a starter playlist,
        // crate items, and notifications wired to the seeded demo world.
        // DEMO_MODE-gated — in prod, real users shouldn't be auto-friended bots.
        after: async (user) => {
          if (process.env.DEMO_MODE === "true") await bootstrapNewUser(user.id);
        },
      },
      update: {
        // Better Auth's public update-user endpoint always accepts `name` and
        // `image`, bypassing the zod limits in actions/profile.ts — re-clamp
        // them here. (App fields are input: false, so they can't arrive at all.)
        before: async (user) => {
          const data = { ...user };
          if (typeof data.name === "string") {
            data.name = data.name.trim();
            if (!data.name || data.name.length > 80)
              throw new APIError("BAD_REQUEST", {
                message: "Name must be 1–80 characters.",
              });
          }
          if (typeof data.image === "string" && data.image.length > 0) {
            if (data.image.length > 600 || !data.image.startsWith("https://"))
              throw new APIError("BAD_REQUEST", {
                message: "Image must be an https URL.",
              });
          }
          return { data };
        },
      },
    },
  },
});

// Bootstrap a freshly-created real user against the seeded demo directory.
// Defensive: if the seed hasn't run (no demo users yet), it simply no-ops.
const bootstrapNewUser = async (userId: string) => {
  const demos = await db.user.findMany({
    where: { isDemo: true },
    take: 6,
    orderBy: { createdAt: "asc" },
  });
  if (demos.length === 0) return;

  const accepted = demos.slice(0, 4);
  const pending = demos.slice(4, 6);

  await db.$transaction(async (tx) => {
    // Mutual accepted follows with the first few demo users.
    for (const d of accepted) {
      await tx.follow.createMany({
        data: [
          { followerId: userId, followingId: d.id, status: "accepted" },
          { followerId: d.id, followingId: userId, status: "accepted" },
        ],
        skipDuplicates: true,
      });
    }
    // Incoming friend requests still awaiting confirmation.
    for (const d of pending) {
      await tx.follow.createMany({
        data: [{ followerId: d.id, followingId: userId, status: "pending" }],
        skipDuplicates: true,
      });
    }

    // A starter playlist owned by the new user.
    await tx.playlist.create({
      data: {
        ownerId: userId,
        name: "First Light",
        description: "Your starter set — swap these out for your own.",
        spineColor: "#A78BFA",
      },
    });

    // Save a couple of demo playlists to the crate.
    const demoPlaylists = await tx.playlist.findMany({
      where: { ownerId: { in: accepted.map((d) => d.id) } },
      take: 2,
    });
    if (demoPlaylists.length) {
      await tx.crateItem.createMany({
        data: demoPlaylists.map((p) => ({ userId, playlistId: p.id })),
        skipDuplicates: true,
      });
    }

    // Seed the notifications rail.
    await tx.notification.createMany({
      data: [
        ...accepted.slice(0, 1).map((d) => ({
          userId,
          actorId: d.id,
          kind: "follows",
          message: "started following you",
          href: `/profile/${d.handle}`,
        })),
        ...pending.map((d) => ({
          userId,
          actorId: d.id,
          kind: "follows",
          message: "wants to be friends",
          href: "/friends",
        })),
        {
          userId,
          kind: "system",
          message: "Welcome to RESONATE — connect an account to import your playlists.",
          href: "/connect",
        },
      ],
    });
  });
};

/**
 * Server guard for private surfaces and all mutations. Redirects guests to the
 * welcome upsell. Returns the authenticated user (incl. app additionalFields).
 */
export const requireUser = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/welcome");
  return session.user;
};

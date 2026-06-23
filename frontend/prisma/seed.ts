import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

// Seeds the demo world: demo users (isDemo, placeholder emails — Better Auth
// requires a unique email so "no real email" becomes a synthetic one), a handful
// of real-platform tracks, themed playlists, accepted follows, and one ghost
// live session so the ON AIR rail demos before a second browser exists.
//
// Names / colors / playlist titles / cover art are lifted from src/lib/data.ts.
// Per-user crate items + notifications are created on first real sign-in by the
// bootstrap hook in auth-server.ts, not here.

// Guard against seeding the demo world into a production database by accident.
if (process.env.DEMO_MODE !== "true") {
  console.error("Refusing to seed: set DEMO_MODE=true to seed the demo world.");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const DEMO_USERS = [
  { handle: "maya", name: "Maya Okonkwo", color: "#7c5cff", bio: "dub room resident · soundcloud lifer" },
  { handle: "devon", name: "Devon Carter", color: "#ff5500", bio: "live sets after midnight" },
  { handle: "priya", name: "Priya Nair", color: "#ff0033", bio: "tiny desk → big rooms" },
  { handle: "kai", name: "Kai Tanaka", color: "#00c2a8", bio: "deep focus, deeper low end" },
  { handle: "nora", name: "Nora Åkerlund", color: "#38bdf8", bio: "warehouse + cold air" },
  { handle: "leo", name: "Leo Vásquez", color: "#ffb02e", bio: "turning it ALL the way up" },
  { handle: "theo", name: "Theo Brandt", color: "#2dd4bf", bio: "ID that track immediately" },
  { handle: "iris", name: "Iris Calloway", color: "#7c5cff", bio: "" },
  { handle: "dex", name: "Dex Marlowe", color: "#ff8a3d", bio: "" },
  { handle: "sasha", name: "Sasha Lim", color: "#35c98c", bio: "" },
  { handle: "rio", name: "Rio Tanaka", color: "#1db954", bio: "" },
] as const;

// ⚠️ Placeholder platform IDs — verify embeddability during M5 (real playback).
// YouTube error codes 101/150 = embed-blocked → auto-skip in session-audio.
const TRACKS = [
  { title: "Midnight City", artist: "M83", platform: "youtube", platformId: "dX3k_QDnzHE", durationSec: 244 },
  { title: "Nightcall", artist: "Kavinsky", platform: "youtube", platformId: "MV_3Dpw-BRY", durationSec: 258 },
  { title: "Teardrop", artist: "Massive Attack", platform: "youtube", platformId: "u7K72X4eo_s", durationSec: 331 },
  { title: "Sunday Best", artist: "Surfaces", platform: "youtube", platformId: "OOUtdcZGRSU", durationSec: 167 },
  { title: "Glue", artist: "Bicep", platform: "youtube", platformId: "fNbZHpsr5Lo", durationSec: 269 },
  { title: "Innerbloom", artist: "RÜFÜS DU SOL", platform: "youtube", platformId: "Tx9zMFodNtA", durationSec: 593 },
  { title: "Tastes Like...", artist: "Demo Set", platform: "soundcloud", platformId: "user-demo/tastes-like", durationSec: 312 },
  { title: "Dub Room Live", artist: "Maya", platform: "soundcloud", platformId: "user-demo/dub-room-live", durationSec: 1840 },
  { title: "Cold Air", artist: "Nora Å", platform: "soundcloud", platformId: "user-demo/cold-air", durationSec: 421 },
] as const;

const scUrl = (id: string) => `https://soundcloud.com/${id}`;
const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

async function main() {
  // ── Demo users ────────────────────────────────────────────────────────────
  const users = new Map<string, { id: string }>();
  for (const u of DEMO_USERS) {
    const user = await prisma.user.upsert({
      where: { email: `${u.handle}@demo.resonate` },
      update: { name: u.name, color: u.color, bio: u.bio || null, isDemo: true },
      create: {
        email: `${u.handle}@demo.resonate`,
        handle: u.handle,
        name: u.name,
        color: u.color,
        bio: u.bio || null,
        emailVerified: true,
        isDemo: true,
      },
      select: { id: true },
    });
    users.set(u.handle, user);
  }

  // ── Tracks ──────────────────────────────────────────────────────────────────
  const tracks = new Map<string, { id: string }>();
  for (const t of TRACKS) {
    const url = t.platform === "youtube" ? ytUrl(t.platformId) : scUrl(t.platformId);
    const track = await prisma.track.upsert({
      where: { platform_platformId: { platform: t.platform, platformId: t.platformId } },
      update: { title: t.title, artist: t.artist, durationSec: t.durationSec, url },
      create: {
        title: t.title,
        artist: t.artist,
        durationSec: t.durationSec,
        platform: t.platform,
        platformId: t.platformId,
        url,
      },
      select: { id: true },
    });
    tracks.set(t.platformId, track);
  }

  // ── Playlists (owner, themed cover/spine, a few tracks each) ─────────────────
  const PLAYLISTS = [
    {
      owner: "maya", name: "NIGHT DRIVES", spineColor: "#ff4d6d",
      cover: "/images/generated-1781017742186.png",
      trackIds: ["dX3k_QDnzHE", "MV_3Dpw-BRY", "fNbZHpsr5Lo"],
    },
    {
      owner: "devon", name: "SUNDAY SOUL", spineColor: "#1db954",
      cover: "/images/generated-1781017742123.png",
      trackIds: ["OOUtdcZGRSU", "u7K72X4eo_s"],
    },
    {
      owner: "nora", name: "WAREHOUSE", spineColor: "#ff5500",
      cover: "/images/generated-1781017745172.png",
      trackIds: ["user-demo/cold-air", "fNbZHpsr5Lo", "Tx9zMFodNtA"],
    },
    {
      owner: "kai", name: "DEEP FOCUS", spineColor: "#7c5cff",
      cover: "/images/generated-1781017743508.png",
      trackIds: ["Tx9zMFodNtA", "u7K72X4eo_s"],
    },
  ] as const;

  const playlists = new Map<string, { id: string }>();
  for (const p of PLAYLISTS) {
    const ownerId = users.get(p.owner)!.id;
    const existing = await prisma.playlist.findFirst({
      where: { ownerId, name: p.name },
      select: { id: true },
    });
    const playlist =
      existing ??
      (await prisma.playlist.create({
        data: { ownerId, name: p.name, spineColor: p.spineColor, coverUrl: p.cover },
        select: { id: true },
      }));
    playlists.set(p.name, playlist);

    // (Re)attach tracks in order.
    await prisma.playlistTrack.deleteMany({ where: { playlistId: playlist.id } });
    await prisma.playlistTrack.createMany({
      data: p.trackIds.map((tid, i) => ({
        playlistId: playlist.id,
        trackId: tracks.get(tid)!.id,
        position: i,
        addedById: ownerId,
      })),
    });
  }

  // ── Accepted follows mirroring the mock directory ────────────────────────────
  const FOLLOWS: Array<[string, string]> = [
    ["maya", "devon"], ["devon", "maya"],
    ["priya", "kai"], ["kai", "priya"],
    ["nora", "leo"], ["leo", "nora"],
    ["maya", "priya"], ["devon", "nora"],
    ["theo", "maya"], ["iris", "devon"],
  ];
  await prisma.follow.createMany({
    data: FOLLOWS.map(([a, b]) => ({
      followerId: users.get(a)!.id,
      followingId: users.get(b)!.id,
      status: "accepted",
    })),
    skipDuplicates: true,
  });

  // ── Ghost live session: Devon hosting NIGHT DRIVES, status "live" ────────────
  const devonId = users.get("devon")!.id;
  const nightDrives = playlists.get("NIGHT DRIVES")!;
  const existingSession = await prisma.liveSession.findFirst({
    where: { hostId: devonId, status: "live" },
    select: { id: true },
  });
  if (!existingSession) {
    const session = await prisma.liveSession.create({
      data: {
        hostId: devonId,
        playlistId: nightDrives.id,
        name: "LIVE SET · AFTER MIDNIGHT",
        audience: "public",
        status: "live",
        playing: true,
        currentIndex: 0,
      },
      select: { id: true },
    });
    // Pre-fill the queue from the playlist's tracks.
    const ptracks = await prisma.playlistTrack.findMany({
      where: { playlistId: nightDrives.id },
      orderBy: { position: "asc" },
    });
    await prisma.sessionQueueItem.createMany({
      data: ptracks.map((pt, i) => ({
        sessionId: session.id,
        trackId: pt.trackId,
        position: i,
        addedById: devonId,
      })),
    });
  }

  console.log(`Seeded ${users.size} demo users, ${tracks.size} tracks, ${playlists.size} playlists.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

# RESONATE: Frontend-only → Full Working POC (with Backend)

## Context

All ~16 screens of RESONATE (social playlist app — "listen together, across every platform") are built and polished: home feed, discover, crate, friends, live session (listener + host), playlist view/edit, profiles, search, settings, connected accounts, notifications, plus all modals. But it's a movie set: every screen renders from one 993-line mock file (`src/lib/data.ts`), interactivity is local `useState`, async is faked with `setTimeout(900)`, and the current user is hardcoded. Zero fetch calls, zero persistence, zero auth.

**Goal**: a working POC where two people in two browsers can sign in, manage real playlists, follow each other, and run a live session with synced audio, chat, reactions, and presence — and where anyone can browse and listen without an account.

**Decisions already made:**
1. App logic lives **inside the Next.js app** — route handlers + server actions, Prisma. Persistence + realtime move to **Supabase** (managed Postgres + Supabase Realtime). One external dependency; free tier is fine for a POC.
2. Auth: **Better Auth with Google** — `accessType: "offline"` + `youtube.readonly` scope; provider tokens are stored and auto-refreshed (`auth.api.getAccessToken`) so the same sign-in powers playlist import. Stable lib (no beta), framework-agnostic handler (fork-friendly).
3. Integrations: **real YouTube + real SoundCloud, skip Spotify** (Spotify cards stay rendered, disabled "coming soon"). SoundCloud has no obtainable API key — use its keyless embed widget + oEmbed instead of OAuth.
4. Audio: **real playback** in sessions via embedded YouTube IFrame / SoundCloud widget players, rough-synced (±3s) via backend now-playing state.
5. **Public by default**: browsing, viewing playlists, and solo playback need no account. Auth gates only the personal/social tier — saving (crate + own playlists), following, notifications, settings/import, and live sessions (host *and* tune-in). Guests are sessionless (no anonymous plugin); gated controls prompt sign-in. Home is personalized, so guests land on discover.

## ⚠️ Fork gotchas (custom Next.js 16.2.9 — verified in `node_modules/next/dist/docs/`)

Per `frontend/AGENTS.md`, always check the bundled docs before using a new API. Verified drift so far:

| Area | This fork | Standard Next |
|---|---|---|
| Middleware | **`src/proxy.ts`**, `export function proxy(request)` | `middleware.ts` |
| error.tsx | **`unstable_retry`** prop | `reset` |
| next/image | **`preload`** prop | `priority` |
| Route handler ctx | `params` is a Promise; type via `RouteContext<'/api/x/[id]'>` | varies |
| SSE | `ReadableStream` responses documented in route.md — **works, no custom server needed** | same |
| Server actions | Documented as **queued/sequential** — fine for mutations, wrong for high-frequency posts | same caveat |
| RSC data | Never fetch own route handlers from server components — query DB directly (backend-for-frontend.md) | same guidance |

Also non-Next drift: **Prisma 7** (generator `prisma-client` with TS output, mandatory driver adapter — **`@prisma/adapter-pg` for Postgres**, config in `prisma.config.ts` not package.json; verify exact Postgres adapter setup against Prisma 7 docs) and **zod 4** syntax.

## Stack

```
npm i better-auth @prisma/client @prisma/adapter-pg pg @supabase/supabase-js zod
npm i -D prisma tsx @types/pg
```
(Better Auth is stable — no beta peer-dep games on the fork — and framework-agnostic: one Web-standard catch-all handler, so it barely touches Next internals. It owns its own auth tables; generate them into the Prisma schema with `npx @better-auth/cli generate`. `@supabase/supabase-js` is used only for Realtime — broadcast/presence channels — not auth or data access. No socket.io / swr / react-query.)

Env:
- `DATABASE_URL` — Supabase **pooled** connection (pgBouncer, used by the app)
- `DIRECT_URL` — Supabase **direct** connection (used by `prisma migrate`)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — browser Realtime client (subscribe-only)
- `SUPABASE_SERVICE_ROLE_KEY` — server-side broadcast (server-authoritative; never shipped to client)
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `YOUTUBE_API_KEY`

## Architecture & data flow

```
frontend/
  prisma/schema.prisma + seed.ts          prisma.config.ts
  src/
    proxy.ts                              # selective gate (fork middleware): Better Auth cookie check on private segments only
    lib/
      db.ts                               # PrismaClient (via @prisma/adapter-pg) on globalThis (HMR-safe)
      auth.ts                             # betterAuth(): Google (offline + youtube.readonly), prismaAdapter,
                                          #   requireUser() helper, databaseHooks.user.create.after → bootstrap social world
      types.ts                            # Platform union + presentation constants moved from data.ts
      use-realtime.ts                     # client hook: subscribe to a Supabase channel, append events
      supabase/
        client.ts                         # browser client (anon key) — Realtime subscribe-only
      dal/                                # 'server-only' reads. Public reads (playlist view, discover, profile, search)
                                          #   take an optional viewer; private reads (crate, social, sessions, notifications) start requireUser()
      server/
        realtime.ts                       # service-role client; server-authoritative broadcast (replaces bus)
        youtube.ts                        # Data API v3; user token via auth.api.getAccessToken (auto-refresh)
        soundcloud.ts                     # oEmbed fetch + URL parsing
    app/
      actions/                            # 'use server' mutations: playlists, social, sessions,
                                          #   import, accounts, notifications
      api/auth/[...all]/route.ts          # Better Auth catch-all (toNextJsHandler)
      api/sessions/[id]/heartbeat/route.ts# POST every 5s from host (too chatty for actions) → persist + broadcast
      api/sessions/[id]/reactions/route.ts# POST fire-and-forget → broadcast
      # no SSE routes: clients subscribe to Supabase channels directly
    components/players/
      youtube-player.tsx  soundcloud-player.tsx
      sc-playlist-reader.tsx              # hidden widget + getSounds() for import
      session-audio.tsx                   # picks player by platform, drift-corrects, JOIN AUDIO overlay
```

**Rules:** server components read DB via `dal/*` directly. Client mutations call server actions (replace each modal's `setTimeout(900)` with `await action()` + `useTransition`), each action: zod-validate → authorize → write → `revalidatePath` → **broadcast on the Supabase channel (service role)** if live. High-frequency traffic (heartbeat, reactions) uses POST route handlers since actions serialize — they write/persist then broadcast. Live updates flow down via Supabase Realtime subscriptions; initial state always comes from the RSC render. Writes stay server-authoritative — clients only **subscribe**, never broadcast. Gating is per-surface: public pages render for guests (a gated control like Save/Follow prompts sign-in); private pages and **all** mutations call `requireUser()`.

**Dynamic routes**: `playlist/page.tsx → playlist/[id]/page.tsx` (+ `/edit`), `session → session/[id]` (+ `/host`), `profile/devon → profile/[handle]`. JSX stays as-is; only data sources change.

## DB schema (Prisma, Supabase Postgres — String + TS unions; Postgres enums now available but kept as strings to minimize churn)

- **User + auth tables**: Better Auth's `user`/`session`/`account`/`verification` (generated via `npx @better-auth/cli generate`). App fields (handle (unique), color, bio?, isDemo) added to `user` via `additionalFields`; `name`/`email`/`image` are Better Auth's own. The Google `account` row doubles as the YouTube connection — `accessToken`/`refreshToken`/`accessTokenExpiresAt`/`scope` live there.
- **Follow**: followerId, followingId, status `"pending"|"accepted"`, @@unique(pair) — covers follows AND friend requests
- **Track**: title, artist, durationSec?, platform `"youtube"|"soundcloud"`, platformId, url, artworkUrl?, @@unique(platform, platformId)
- **Playlist**: ownerId, name, description?, coverUrl?, spineColor, sourcePlatform?, sourceUrl?
- **PlaylistTrack**: playlistId, trackId, position, addedById?, @@unique(playlistId, trackId)
- **CrateItem**: userId, playlistId, savedAt — "recently saved" (own playlists = "collections")
- **LiveSession**: hostId, playlistId?, name, audience `"friends"|"public"`, queueOpen, status `"live"|"ended"`, startedAt, endedAt? + sync state: currentIndex, positionMs, positionAt (server ts), playing
- **SessionQueueItem**: sessionId, trackId, position, addedById?, playedAt?
- **SessionListener**: sessionId, userId, joinedAt, lastSeenAt, @@unique(pair)
- **ChatMessage**: sessionId, userId, body, createdAt
- **Reaction**: sessionId, userId, emoji, createdAt
- **Notification**: userId (recipient), actorId?, kind `"live"|"shares"|"follows"|"system"` (matches UI filter tabs), message, href?, readAt?
- **ConnectedAccount**: userId, platform, username?, profileUrl?, lastSyncedAt?, @@unique(userId, platform)

Display strings ("24 TRACKS · 1H42M", taste-match %) are computed in DAL, not stored.

## Realtime: Supabase Realtime (broadcast + presence — no custom server, no sockets)

- `server/realtime.ts`: service-role Supabase client. Server broadcasts via `supabase.channel(name).send({ type: 'broadcast', event, payload })`. Channels: `session:{id}` (broadcast: chat | reaction | queue | now-playing | ended; **presence** for the live listener stack) and `global` (broadcast: on-air | notification:{userId}).
- `supabase/client.ts` + `use-realtime.ts`: browser client (anon key) subscribes to a channel and appends incoming events to state. Tune-in flow: `joinSession` action (`requireUser` — sessions are account-gated) upserts `SessionListener` (persisted membership) → client subscribes + `channel.track({ userId })` for presence. No `ReadableStream`/`: ping`/abort plumbing — Supabase manages the connection; presence auto-drops on disconnect.
- **Chat**: action persists + broadcasts; UI = RSC initial messages + Realtime appends + `useOptimistic` echo.
- **Now-playing sync**: host client is the clock — every 5s and on play/pause/skip, POST heartbeat `{index, positionMs, playing}` → persist to `LiveSession` + broadcast (persisted so late joiners get state from RSC). Listeners compute `expected = positionMs + (now − at)`, `seekTo` when drift > 3s.
- **Presence**: live listener stack comes from the channel's presence state (join/leave events), not a DB poll — replaces the SSE abort-based presence-drop.
- **Queue/reactions**: broadcast full small payloads (full ordered queue, aggregated reaction counts). No diffing.

## Platform integrations

**YouTube** (`lib/server/youtube.ts`): `videos.list`/`playlistItems.list` ≈ 1 unit (cheap); `search.list` = 100 units — only behind an explicit "search YouTube" button. `playlists.list?mine=true` with the user's Google token from `auth.api.getAccessToken({ body: { providerId: "google" }, headers })` (Better Auth refreshes it automatically when expired). Import = server action: fetch items → upsert Tracks → create Playlist. Playback via IFrame Player API wrapper exposing `load/play/pause/seekTo/getCurrentTime`; error codes 101/150 (embed-blocked) → auto-skip, mapping onto the existing `embed-error` state card.

**SoundCloud** (keyless): oEmbed (`soundcloud.com/oembed`) validates pasted URLs + gives title/author/artwork server-side. Playlist import is client-side by necessity: hidden widget loads the playlist URL, `getSounds()` enumerates tracks (fallback `skip(i)` + `getCurrentSound()` for lazy-hydrated long lists; cap ~50), then posts the array to a server action. Playback via the same widget API. "Connected as" is honor-system (pasted profile URL), labeled as a link not OAuth.

**/connect & /connected-accounts**: YouTube shows CONNECTED after Google sign-in (check the Google `account` row's `scope` → `ConnectedAccount` row). SoundCloud CONNECT = inline profile-URL paste. Spotify card disabled with "COMING SOON" pill. Import-playlists modal becomes real: YouTube phase-1 lists `mine=true` playlists; SoundCloud phase-1 is a URL-paste list; phase-2 progress = sequential imports.

## Seed (`prisma/seed.ts`) + new-user bootstrap

- Demo users (isDemo, no email): Devon, Maya, Priya, Kai, Nora, Leo, Theo, Iris, Dex, Sasha, Rio — names/colors/bios lifted from `data.ts`; accepted follows mirroring the mock directory.
- ~20 real embeddable YouTube videoIds + ~8 real SoundCloud permalinks, themed to the mock titles (the one place fake data can't survive — playback needs real IDs). Playlists (Night Drives, Sunday Soul, Warehouse…) reuse existing `/public/images/generated-*.png` covers, cross-user `addedById`.
- One seeded **ghost live session** (Devon hosting, `status:"live"`) so home's ON AIR rail and the listener view demo solo before a second browser exists.
- `databaseHooks.user.create.after` in auth.ts: first real Google sign-in gets handle from email, follows to/from 4 demo users, 2 pending requests, a starter playlist, 2 crate items, and the 5 mock notifications with real hrefs — so **both** demo browsers land in an alive app.
- Scripts: `db:migrate`, `db:seed`, `db:reset`.

## Milestones (each independently demoable)

**M1 — Foundation: DB + auth + seed + public/gated split.** New: prisma/*, db.ts, auth.ts (+ `lib/auth-client.ts`), dal/user.ts, proxy.ts (selective gate), auth route, .env. Touch: welcome page (now an upsell — "browse without an account" enters the public app; CTA → `authClient.signIn.social({ provider: "google" })`), profile-menu + site-header (real user **and** signed-out "Sign in" variant, `authClient.signOut()`), settings (real profile fields, gated). *Demo: browse + play a playlist while signed out; Google sign-in in two browsers; seeded world; gated routes redirect guests, gated controls prompt sign-in.*

**M2 — Playlist & crate CRUD.** New: dal/playlists|crate|search.ts, actions/playlists.ts. Move playlist routes to `[id]`. Touch: crate, home (rotation = followed users' latest playlists), search (Postgres `contains`, `mode: 'insensitive'`), create-playlist-modal, add-to-crate, playlist-actions, track-actions, `/playlist` hrefs. Actions: createPlaylist, renamePlaylist, deletePlaylist, reorderTracks, removeTrack, addTrackByUrl, saveToCrate/unsave. *Demo: full playlist lifecycle + crate + search on real data.*

**M3 — Social & notifications.** New: dal/social|notifications.ts, matching actions, profile/[handle]. Touch: friends page, friend-requests, add-friends-modal, share-set-modal, profiles, notifications list, header unread dot. Actions: setFollow, respondToRequest, sharePlaylist (creates notifications), markAllNotificationsRead. *Demo: A follows B → B confirms → notifications; share a set.*

**M4 — Live sessions realtime (silent).** New: supabase/client.ts, server/realtime.ts, use-realtime.ts, dal/sessions.ts, actions/sessions.ts, heartbeat/reactions POST routes. (No SSE routes — clients subscribe to Supabase channels; `goLive` and notification-creating actions broadcast on `global`.) Move session routes to `[id]`. Touch: go-live-modal (real `goLive` → `/session/{id}/host`), host-body.tsx (the big one: queue/chat/listeners/transport/end), session page (chat, reactions, current-row via Realtime), home + friends on-air rails. `?state=` edge-state overrides stay. *Demo: the core two-browser demo — live session with chat, reactions, presence, queue; now-playing advances via heartbeat.*

**M5 — Platform import + real synced audio.** New: server/youtube|soundcloud.ts, actions/import|accounts.ts, components/players/*. Touch: connect page, connected-accounts, import-playlists-modal, host page (heartbeat from real `getCurrentTime()`), session page (JOIN AUDIO overlay → player mounts, drift-corrected seeks). *Demo: full POC — import your YouTube playlists + a pasted SoundCloud set, go live, second browser hears synced audio.*

Throughout: JSX/styling largely untouched — data sources and handlers swap, plus a signed-out branch on user-aware components (header, save/follow controls) for guest mode. `data.ts` shrinks to nothing; pure-presentation exports (waveform arrays, eqBars, platform color maps, Platform type) move to `lib/types.ts`.

## Risks

1. **Fork drift** — re-check bundled docs per new API; residual risk in exact `RouteContext` typing.
2. **Better Auth on the fork** — low risk: stable lib, framework-agnostic (one Web-standard catch-all handler, minimal Next-internals coupling). It owns its tables, so re-run `npx @better-auth/cli generate` after auth-schema changes and migrate. Fallback if it fights: hand-rolled Google OAuth route handlers + signed cookie (~150 lines, per the fork's own authentication.md).
3. **Prisma 7 drift** — new generator/driver-adapter/config; `@prisma/adapter-pg` + pooled vs direct connection (`DIRECT_URL` for migrations). No native prebuild needed (Postgres adapter is pure JS) — this is *simpler* than the SQLite path.
4. **SoundCloud widget** — lazy getSounds on long lists (skip-iterate, cap 50); non-embeddable tracks → widget ERROR → auto-skip.
5. **YouTube** — quota fine if search is gated; `youtube.readonly` is a sensitive scope → GCP project stays in *testing* mode: add demo accounts as test users; refresh tokens expire after 7 days (re-consent, fine for POC).
6. **Autoplay policy** — JOIN AUDIO click-to-start overlay required; YouTube may need mute-start → unmute.
7. **Supabase dependency** — needs a provisioned project + network (no longer fully self-contained). Free-tier Realtime caps (concurrent connections / messages-per-second) are far above a 2-browser demo. Prisma client on `globalThis` for HMR; Realtime reconnects refetch the RSC tail. Works in `next dev` and on serverless — the single-process constraint is gone.
8. **Realtime authz** — clients use the anon key on **public broadcast channels**, so anyone who knows a channel name could subscribe/snoop. Acceptable for a POC since writes are server-authoritative (clients can't forge state); RLS-authorized channels would require Supabase Auth, which we're deliberately not adopting (keeps the Google `youtube.readonly` flow on Better Auth).

## Verification

- Per milestone: `npm run lint` + `npx tsc --noEmit` + the milestone's demo script above, manually in two browser profiles (one normal, one incognito → two Google accounts).
- M4 end-to-end check: browser A `goLive` → browser B home shows A on-air → tune in → chat both ways < 1s, reaction counts move, listener stack updates on join/leave, host skip advances B's tracklist highlight.
- M5: import a real YouTube playlist (verify rows in `prisma studio`), play in session, B's player seeks within 3s of A after A scrubs.
- Edge states: `?state=ended|offline|region-locked|embed-error` still render the existing cards; real ended sessions render the ended card organically.

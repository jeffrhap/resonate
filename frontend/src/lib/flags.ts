// Feature flags.
//
// LIVE_SESSIONS_ENABLED — the real-time "Listening Room" / Go Live broadcast
// feature (live sessions, ON AIR presence, "TUNE IN" links). Turned off for
// now while we hold on shipping livestreaming. The routes, components and
// Prisma models all still exist — this only hides the entry points, so the
// whole feature comes back by flipping this to `true`.
//
// Typed as `boolean` (not the literal `false`) so the gated branches don't get
// narrowed away as dead code.
export const LIVE_SESSIONS_ENABLED: boolean = false;

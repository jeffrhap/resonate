import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Fork note: middleware is `proxy.ts` here (Next 16 rename). This is an
// OPTIMISTIC gate only — it checks for the presence of the session cookie, never
// the DB. Real authorization happens in the DAL / server actions via requireUser().
//
// Public by default: discover, search, playlist view, profiles, solo playback all
// render for guests. Only the personal/social tier is gated.

// Private prefixes — guests are bounced to the welcome upsell.
const PRIVATE_PREFIXES = [
  "/crate",
  "/friends",
  "/notifications",
  "/settings",
  "/connected-accounts",
  "/connect",
  "/session",
  "/playlist/edit",
  "/profile/edit",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = Boolean(getSessionCookie(request));

  // NOTE: home is public for now — it renders the same mock content for everyone
  // until M2 personalizes it (followed users' rotation). Reinstate the guest
  // redirect below once that lands, so signed-out users land on /discover:
  //   if (pathname === "/" && !signedIn) return NextResponse.redirect(new URL("/discover", request.url));

  const isPrivate =
    PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
    // Editing any playlist is owner-only: /playlist/<id>/edit
    /^\/playlist\/[^/]+\/edit\/?$/.test(pathname);
  if (isPrivate && !signedIn) {
    const url = new URL("/welcome", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Skip API routes, Next internals, and static assets. NOTE: because `api` is
  // excluded, route handlers get no gating here — every new handler must do its
  // own auth (requireUser / auth.api.getSession), like the Better Auth catch-all.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)"],
};

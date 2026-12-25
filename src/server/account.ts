import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { cache } from "react";
import { TEAM_IDS } from "@/data/teams";
import type { TeamId } from "@/lib/types";
import { authAvailability, getAuth } from "@/server/auth";

/** The signed-in Google account (or development sign-in), for rendering and for authorizing writes. */
export interface Account {
  userId: string;
  name: string;
  email: string;
  image: string | null;
  favoriteTeam: TeamId | null;
}

/**
 * The viewer's account and when it was read, looked up once per request. `seenAt` is taken before the session read,
 * and cached with it, so a later caller in the same request never dates an older read as newer.
 */
export const readAccount = cache(async (): Promise<{ account: Account | null; seenAt: number }> => {
  // headers() first: it marks the render as request-time, so no session read runs during a prerender.
  const requestHeaders = await headers();
  // A runtime prefetch does resolve headers(), and still forbids reading the clock: io() holds that back too.
  await io();
  const seenAt = Date.now();
  const auth = await getAuth();
  if (!auth) return { account: null, seenAt };
  // Renders never refresh the session: a render can't set the renewed cookie, so a refresh here would extend the
  // database row while the browser cookie still expired. Renewal happens through the /api/auth/get-session route
  // handler (the client account menu calls it once on mount when signed in).
  const session = await auth.api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
  if (!session) return { account: null, seenAt };
  const { id, name, email, image, favoriteTeam } = session.user;
  return {
    account: {
      userId: id,
      name,
      email,
      image: image ?? null,
      favoriteTeam: favoriteTeam && TEAM_IDS.has(favoriteTeam) ? favoriteTeam : null,
    },
    seenAt,
  };
});

/** The viewer's account. Null when signed out or when sign-in is unavailable. */
export async function getAccount(): Promise<Account | null> {
  return (await readAccount()).account;
}

/** The error a write returns when nobody is signed in: sign-in when it can work, otherwise that it is unavailable. */
export function signedOutError(): "sign_in_required" | "auth_unavailable" {
  return authAvailability().available ? "sign_in_required" : "auth_unavailable";
}

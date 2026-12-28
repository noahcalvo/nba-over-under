"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import type { TeamId } from "@/lib/types";
import { acceptReading, getVisitorTeam, watchRestores } from "./theme-client";

/**
 * Hands the account's team, as the server read it, to the document. Before paint, so a page whose cookie disagreed
 * switches at once. A page Next kept hidden runs this again with its old reading, which `acceptReading` ignores.
 * An account with no team takes the one chosen before signing in.
 */
export function ThemeSync({ team, seenAt, signedIn }: { team: TeamId | null; seenAt: number; signedIn: boolean }) {
  const router = useRouter();
  useLayoutEffect(() => {
    watchRestores();
    acceptReading({ team, seenAt });
  }, [team, seenAt]);
  useEffect(() => {
    // The refresh drops pages the router still holds from before the save.
    if (!signedIn || team || !getVisitorTeam()) return;
    import("./adopt-visitor")
      .then(({ adoptVisitorTeam }) => adoptVisitorTeam())
      .then((saved) => saved && router.refresh())
      // Not loaded: the cookie stays, for the next page load.
      .catch(() => {});
  }, [signedIn, team, router]);
  return null;
}

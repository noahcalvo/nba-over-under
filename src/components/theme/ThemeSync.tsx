"use client";

import { useLayoutEffect } from "react";
import type { TeamId } from "@/lib/types";
import { acceptReading, watchRestores } from "./theme-client";

/**
 * Hands the account's team, as the server read it, to the document. Before paint, so a page whose cookie disagreed
 * switches at once. A page Next kept hidden runs this again with its old reading, which `acceptReading` ignores.
 */
export function ThemeSync({ team, seenAt }: { team: TeamId | null; seenAt: number }) {
  useLayoutEffect(() => {
    watchRestores();
    acceptReading({ team, seenAt });
  }, [team, seenAt]);
  return null;
}

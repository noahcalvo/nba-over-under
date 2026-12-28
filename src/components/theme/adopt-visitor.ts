import { sendJson } from "@/components/access/send-json";
import { THEME } from "@/config/theme";
import type { TeamId } from "@/lib/types";
import { acceptReading, getVisitorTeam } from "./theme-client";

// A file of its own, loaded only by a visit that has a team to save: theme-client is on every page.

/** A save of the visitor's team is running or has failed: one failed try per document. */
let adopting = false;

/**
 * Signed in without a favorite team: saves the visitor's as the account's. True once saved; on failure the visitor
 * cookie stays, for the next page load to try.
 */
export async function adoptVisitorTeam(): Promise<boolean> {
  const teamId = getVisitorTeam();
  if (!teamId || adopting) return false;
  adopting = true;
  const result = await sendJson("/api/account/favorite-team", "PUT", { teamId }, { timeoutMs: THEME.saveTimeoutMs });
  if (!result.ok || typeof result.data.seenAt !== "number") return false;
  adopting = false;
  acceptReading({ team: result.data.favoriteTeam as TeamId | null, seenAt: result.data.seenAt });
  return true;
}

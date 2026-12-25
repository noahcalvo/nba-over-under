import type { TeamId } from "@/lib/types";

/** The account's favorite team as a server saw it. `seenAt` is that server's clock, in ms. */
export interface ThemeReading {
  team: TeamId | null;
  seenAt: number;
}

/**
 * Which reading to believe. Next keeps left pages mounted with their old props and runs their effects again when they
 * show, so an older reading must never undo a newer one. A tie goes to the incoming one.
 * Ordering trusts the servers' clocks: a save and a render on instances whose clocks differ by more than the gap
 * between them can order wrongly until the next load.
 */
export function newerReading(current: ThemeReading | null, incoming: ThemeReading): ThemeReading {
  return current && incoming.seenAt < current.seenAt ? current : incoming;
}

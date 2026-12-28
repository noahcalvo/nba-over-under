import { buildTutorialLeague, TUTORIAL_VIEWER_ID } from "@/data/tutorial-league";
import { currentPickNumber, managerOnTheClock } from "@/lib/draft";
import type { SideRef } from "@/lib/draft-filters";
import type { League } from "@/lib/types";
import { applyTutorialCommand } from "./session";

// The demo draft started from outside the draft room (the landing page's Over or Under call), and where it stands.

/** A fresh demo whose first pick is the viewer's call, decided by the same rules as any pick. */
export function openDemoDraft({ teamId, side }: SideRef): League {
  const command = { type: "confirm" as const, teamId, side, pickNumber: 1 };
  const result = applyTutorialCommand(buildTutorialLeague(), TUTORIAL_VIEWER_ID, command);
  if (!result.ok) throw new Error(`opening pick refused: ${result.error}`);
  return result.value;
}

/** True while a simulated manager is on the clock. */
export function rivalsDue(league: League): boolean {
  return league.draft.status === "live" && managerOnTheClock(league.draft) !== TUTORIAL_VIEWER_ID;
}

export type LandingDraft =
  | { kind: "first" }
  | { kind: "rivals" | "yours"; pickNumber: number }
  | { kind: "drafted" }
  | { kind: "done" };

/** What the landing page's board says about this tab's demo. */
export function landingDraft(league: League): LandingDraft {
  if (league.draft.picks.length === 0) return { kind: "first" };
  const pickNumber = currentPickNumber(league.draft);
  if (league.draft.status === "live" && pickNumber !== null) {
    return { kind: rivalsDue(league) ? "rivals" : "yours", pickNumber };
  }
  return { kind: league.draft.status === "complete" ? "done" : "drafted" };
}

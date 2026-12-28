import { describe, expect, it } from "vitest";
import { buildTutorialLeague, TUTORIAL_VIEWER_ID, tutorialTeams } from "@/data/tutorial-league";
import { currentPickNumber } from "@/lib/draft";
import { fadeTargets } from "@/lib/fades";
import type { League } from "@/lib/types";
import { landingDraft, openDemoDraft, rivalsDue } from "./opening";
import { applyTutorialCommand } from "./session";
import { simulateAll, simulateStep } from "./simulation";
import { restoreTutorial, snapshotOf } from "./snapshot";
import { eligibleSides } from "./strategy";

const teams = tutorialTeams();
const OPENINGS = eligibleSides(buildTutorialLeague().draft, TUTORIAL_VIEWER_ID, teams);

/** The rivals' picks, one step at a time, until it is the viewer's turn again. */
function untilViewersTurn(league: League): League {
  let current = league;
  while (rivalsDue(current)) current = simulateStep(current, teams, "draft");
  return current;
}

describe("opening the demo from a call", () => {
  it("opens with every team and side, as the viewer's pick 1 and nothing else", () => {
    expect(OPENINGS).toHaveLength(60);
    for (const ref of OPENINGS) {
      const league = openDemoDraft(ref);
      expect(league.draft.picks).toEqual([{ pickNumber: 1, managerId: TUTORIAL_VIEWER_ID, ...ref }]);
      expect(league.version).toBe(2);
    }
  });

  it("throws for a side that doesn't exist", () => {
    expect(() => openDemoDraft({ teamId: "XXX", side: "OVER" })).toThrow();
  });

  it("has rivals due only after the opening, until the snake comes back at pick 8", () => {
    expect(rivalsDue(buildTutorialLeague())).toBe(false);
    for (const ref of OPENINGS) {
      const opened = openDemoDraft(ref);
      expect(rivalsDue(opened)).toBe(true);
      const stopped = untilViewersTurn(opened);
      expect(stopped.draft.picks).toHaveLength(7);
      expect(currentPickNumber(stopped.draft)).toBe(8);
    }
  });

  it("survives a snapshot", () => {
    const opened = openDemoDraft({ teamId: "MIN", side: "OVER" });
    expect(restoreTutorial(snapshotOf(opened))?.league.draft.picks).toEqual(opened.draft.picks);
  });
});

describe("landingDraft", () => {
  it("says where the demo stands, from the empty board to the finished draft", () => {
    expect(landingDraft(buildTutorialLeague())).toEqual({ kind: "first" });
    const opened = openDemoDraft({ teamId: "MIN", side: "OVER" });
    expect(landingDraft(opened)).toEqual({ kind: "rivals", pickNumber: 2 });
    expect(landingDraft(untilViewersTurn(opened))).toEqual({ kind: "yours", pickNumber: 8 });
    const drafted = simulateAll(opened, teams, "draft");
    expect(landingDraft(drafted)).toEqual({ kind: "drafted" });
    const faded = applyTutorialCommand(drafted, TUTORIAL_VIEWER_ID, {
      type: "fade",
      managerId: TUTORIAL_VIEWER_ID,
      targetPickNumber: fadeTargets(drafted.draft, TUTORIAL_VIEWER_ID)[0].pickNumber,
    });
    if (!faded.ok) throw new Error(faded.error);
    expect(landingDraft(simulateAll(faded.value, teams, "fades"))).toEqual({ kind: "done" });
  });
});

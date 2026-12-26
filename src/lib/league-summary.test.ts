import { describe, expect, it } from "vitest";
import { draftIq, draftTier, gotAway, leagueFades, mostOnPace, onPaceBySide, undraftedSides } from "@/lib/league-summary";
import { indexTeams } from "@/lib/lines";
import type { Basis } from "@/lib/scoring";
import { computeStandings, type ScoringInput } from "@/lib/standings";
import type { DraftStatus, Side, Team, TeamId } from "@/lib/types";

function team(id: string, line: number, wins: number, losses: number): Team {
  return { id, nbaId: 0, city: id, name: id, conference: "East", color: "#000000", line, prevWins: 40, wins, losses };
}

// Settled records, so both bases score alike: H beats its line by 10 (Over +2, Under −2), K misses it by 5 (Over −1.5,
// Under +1.5), E lands exactly on it.
const H = team("H", 40, 50, 32);
const K = team("K", 40, 35, 47);
const E = team("E", 41, 41, 41);
/** Halfway through: pace 50 against 40. */
const HALF = team("X", 40, 25, 16);
const UNPLAYED = team("U", 40, 0, 0);

type PickSpec = [string, TeamId, Side];

function league(picks: PickSpec[], options: { status?: DraftStatus; voided?: PickSpec[]; fades?: Array<[string, number]> } = {}): ScoringInput {
  const build = ([managerId, teamId, side]: PickSpec, index: number) => ({ pickNumber: index + 1, managerId, teamId, side });
  return {
    managers: ["m1", "m2", "m3"].map((id, seat) => ({ id, seat, displayName: null })),
    draft: {
      status: options.status ?? "complete",
      rounds: 2,
      seatOrder: ["m1", "m2", "m3"],
      picks: picks.map(build),
      voidedPicks: (options.voided ?? []).map((pick, index) => build(pick, picks.length + index)),
      blockedPick: null,
    },
    fades: (options.fades ?? []).map(([managerId, targetPickNumber], index) => ({ id: `f${index}`, managerId, targetPickNumber })),
  };
}

const standings = (input: ScoringInput, teams: Team[], basis: Basis = "projected") =>
  computeStandings(input, indexTeams(teams), basis);

describe("undraftedSides", () => {
  it("lists every side without a retained pick, scored on the basis", () => {
    const sides = undraftedSides(league([["m1", "H", "OVER"]]).draft, [H, K], "projected");
    expect(sides.map((s) => [s.team.id, s.side, s.evaluation.points])).toEqual([
      ["H", "UNDER", -2],
      ["K", "OVER", -1.5],
      ["K", "UNDER", 1.5],
    ]);
  });

  it("counts a voided pick's side as undrafted", () => {
    const { draft } = league([["m1", "H", "OVER"]], { voided: [["m2", "H", "UNDER"]] });
    expect(undraftedSides(draft, [H], "projected").map((s) => s.side)).toEqual(["UNDER"]);
  });
});

describe("draftTier", () => {
  it.each([
    [-14, "S"], [-10, "S"], [-9.99, "A"], [-5, "A"], [-4.99, "B"], [0, "B"],
    [0.01, "C"], [5, "C"], [5.01, "D"], [9.99, "D"], [10, "F"], [14, "F"],
  ])("%d is %s", (total, tier) => {
    expect(draftTier(total)).toBe(tier);
  });

  it("ignores floating-point noise at a cutoff", () => {
    expect(draftTier(-10 + 1e-12)).toBe("S");
    expect(draftTier(10 - 1e-12)).toBe("F");
  });
});

describe("draftIq", () => {
  const read = (input: ScoringInput, teams: Team[], basis: Basis = "projected") =>
    draftIq(undraftedSides(input.draft, teams, basis), input.draft.status, basis);

  it("adds up the undrafted sides' points", () => {
    expect(read(league([["m1", "H", "OVER"]]), [H, K])).toEqual({ status: "scored", total: -2, tier: "B" });
  });

  it("is the drafted total with its sign flipped", () => {
    const input = league([["m1", "H", "UNDER"], ["m2", "K", "OVER"], ["m3", "E", "OVER"]]);
    const result = read(input, [H, K, E]);
    const drafted = standings(input, [H, K, E]).rows.reduce((sum, row) => sum + row.callPoints, 0);
    expect(result).toMatchObject({ total: -drafted });
  });

  it("waits for the draft's picks to be final", () => {
    expect(read(league([["m1", "H", "OVER"]], { status: "live" }), [H])).toEqual({ status: "pending", reason: "draft" });
    expect(read(league([["m1", "H", "OVER"]], { status: "fades" }), [H]).status).toBe("scored");
  });

  it("waits for every undrafted team to be scored on the basis", () => {
    const input = league([["m1", "H", "OVER"]]);
    expect(read(input, [H, UNPLAYED])).toEqual({ status: "pending", reason: "no_games" });
    expect(read(input, [H, HALF], "final")).toEqual({ status: "pending", reason: "unsettled" });
  });

  it("has nothing to grade when every side was drafted", () => {
    expect(read(league([["m1", "H", "OVER"], ["m2", "H", "UNDER"]]), [H])).toEqual({ status: "pending", reason: "all_drafted" });
  });
});

describe("gotAway", () => {
  const read = (input: ScoringInput, teams: Team[]) =>
    gotAway(undraftedSides(input.draft, teams, "projected"), input.draft.status, "projected");

  it("is the best-scoring undrafted side", () => {
    const result = read(league([["m1", "H", "UNDER"]]), [H, K]);
    expect(result.status === "scored" && result.sides.map((s) => [s.team.id, s.side])).toEqual([["H", "OVER"]]);
  });

  it("keeps every tied side", () => {
    const twin = team("T", 40, 50, 32);
    const result = read(league([]), [H, twin]);
    expect(result.status === "scored" && result.sides.map((s) => s.team.id)).toEqual(["H", "T"]);
  });

  it("is empty when no undrafted side has positive points", () => {
    expect(read(league([["m1", "H", "OVER"]]), [H, E])).toEqual({ status: "scored", sides: [] });
  });

  it("waits like League IQ", () => {
    expect(read(league([], { status: "not_started" }), [H])).toEqual({ status: "pending", reason: "draft" });
  });
});

describe("mostOnPace", () => {
  it("names the manager with the most correct picks, out of all their picks", () => {
    const input = league([["m1", "H", "OVER"], ["m2", "K", "OVER"], ["m1", "K", "UNDER"], ["m2", "H", "UNDER"]]);
    expect(mostOnPace(standings(input, [H, K]))).toEqual({ managerIds: ["m1"], correct: 2, total: 2 });
  });

  it("keeps ties, and drops the total when it differs between them", () => {
    const input = league([["m1", "H", "OVER"], ["m2", "K", "UNDER"], ["m2", "E", "OVER"]]);
    const result = mostOnPace(standings(input, [H, K, E]));
    expect(result?.managerIds.toSorted()).toEqual(["m1", "m2"]);
    expect(result).toMatchObject({ correct: 1, total: null });
  });

  it("counts only settled picks on the final basis", () => {
    const input = league([["m1", "H", "OVER"], ["m1", "X", "OVER"]]);
    expect(mostOnPace(standings(input, [H, HALF], "final"))).toEqual({ managerIds: ["m1"], correct: 1, total: 1 });
  });

  it("is null before anything is scored", () => {
    expect(mostOnPace(standings(league([["m1", "U", "OVER"]]), [UNPLAYED]))).toBeNull();
  });
});

describe("onPaceBySide", () => {
  it("counts each side against its own drafted picks; a push is not on pace", () => {
    const input = league([["m1", "H", "OVER"], ["m2", "K", "OVER"], ["m3", "E", "OVER"], ["m2", "H", "UNDER"]]);
    expect(onPaceBySide(standings(input, [H, K, E]))).toEqual({
      OVER: { correct: 1, total: 3 },
      UNDER: { correct: 0, total: 1 },
    });
  });

  it("counts only settled picks on the final basis", () => {
    const input = league([["m1", "H", "OVER"], ["m2", "X", "OVER"]]);
    expect(onPaceBySide(standings(input, [H, HALF], "final")).OVER).toEqual({ correct: 1, total: 1 });
    expect(onPaceBySide(standings(input, [H, HALF])).OVER).toEqual({ correct: 2, total: 2 });
  });
});

describe("leagueFades", () => {
  it("lists every manager's fade in draft order, whatever the ranking", () => {
    const input = league([["m1", "H", "UNDER"], ["m2", "K", "UNDER"], ["m3", "H", "OVER"]], {
      fades: [["m3", 1], ["m1", 2], ["m2", 1]],
    });
    const fades = leagueFades(standings(input, [H, K]), input.managers);
    expect(fades.map((f) => f.fade.managerId)).toEqual(["m1", "m2", "m3"]);
  });
});

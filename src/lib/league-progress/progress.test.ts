import { describe, expect, it } from "vitest";
import { leagueProgress } from "@/lib/league-progress/progress";
import type { DayResult, SeasonResults } from "@/lib/league-progress/results";
import { indexTeams } from "@/lib/lines";
import { shiftGameDay } from "@/lib/nba-schedule/game-day";
import { computeStandings, type ScoringInput } from "@/lib/standings";
import type { DraftStatus, Team } from "@/lib/types";

function team(id: string, line: number, wins: number, losses: number): Team {
  return { id, nbaId: 0, city: id, name: id, conference: "East", color: "#000000", line, prevWins: 40, wins, losses };
}

/** `"10-21W 11-01L"` → results in 2026. */
function games(text: string): DayResult[] {
  return text.split(" ").map((game) => ({ day: `2026-${game.slice(0, 5)}`, result: game.slice(5) as "W" | "L" }));
}

// 2026-10-21 is a Wednesday; 10-25, 11-01 and 11-08 are Sundays.
const P = games("10-21W 10-23W 10-25L 11-01W 11-07L 11-10W");
const Q = games("10-23L 10-24L 11-01W 11-08W 11-09L");

const TEAMS = [team("P", 40.5, 4, 2), team("Q", 30.5, 2, 3), team("Z", 20.5, 0, 0)];
const RESULTS: SeasonResults = { P, Q };

function league(status: DraftStatus = "complete"): ScoringInput {
  return {
    managers: [
      { id: "m1", seat: 0, displayName: "Ann" },
      { id: "m2", seat: 1, displayName: "Bo" },
    ],
    draft: {
      status,
      rounds: 1,
      seatOrder: ["m1", "m2"],
      voidedPicks: [],
      blockedPick: null,
      picks: [
        { pickNumber: 1, managerId: "m1", teamId: "P", side: "UNDER" },
        { pickNumber: 2, managerId: "m2", teamId: "Q", side: "OVER" },
      ],
    },
    // m2 fades m1's pick, which misses while P is on pace to beat its line.
    fades: [{ id: "f1", managerId: "m2", targetPickNumber: 1 }],
  };
}

function totalsFor(teams: Team[]): Record<string, number> {
  const { rows } = computeStandings(league(), indexTeams(teams), "projected");
  return Object.fromEntries(rows.map((row) => [row.managerId, row.totalPoints]));
}

const days = (points: { day: string }[]) => points.map((point) => point.day);

describe("leagueProgress status", () => {
  it("waits for the draft's picks", () => {
    expect(leagueProgress(league("live"), TEAMS, RESULTS)).toEqual({
      status: "draft",
      daily: [],
      weekly: [],
      behind: false,
    });
  });

  it("waits for every drafted team to play", () => {
    const teams = [team("P", 40.5, 4, 2), team("Q", 30.5, 0, 0)];
    expect(leagueProgress(league(), teams, RESULTS)).toEqual({ status: "no_games", daily: [], weekly: [], behind: false });
  });

  it("reports missing history when a drafted team has no results", () => {
    for (const results of [{ P }, { P, Q: [] }] as SeasonResults[]) {
      expect(leagueProgress(league(), TEAMS, results)).toEqual({
        status: "no_history",
        daily: [],
        weekly: [],
        behind: true,
      });
    }
  });

  it("is ready once every drafted team has results", () => {
    const progress = leagueProgress(league("fades"), TEAMS, RESULTS);
    expect(progress.status).toBe("ready");
    expect(progress.behind).toBe(false);
  });
});

describe("leagueProgress points", () => {
  it("starts on the first day every drafted team has played and samples weekly on Sundays", () => {
    // Q's first game is 10-23; the latest result is P's on 11-10.
    expect(days(leagueProgress(league(), TEAMS, RESULTS).weekly)).toEqual([
      "2026-10-23",
      "2026-10-25",
      "2026-11-01",
      "2026-11-08",
      "2026-11-10",
    ]);
  });

  it("has one point for each of the last 14 calendar days", () => {
    const expected = Array.from({ length: 14 }, (_, i) => shiftGameDay("2026-10-28", i));
    expect(days(leagueProgress(league(), TEAMS, RESULTS).daily)).toEqual(expected);
  });

  it("starts the daily points no earlier than the first day", () => {
    const teams = [team("P", 40.5, 2, 0), team("Q", 30.5, 0, 2)];
    const progress = leagueProgress(league(), teams, RESULTS);
    expect(days(progress.daily)).toEqual(["2026-10-23", "2026-10-24"]);
    expect(days(progress.weekly)).toEqual(["2026-10-23", "2026-10-24"]);
  });

  it("does not repeat a day that is the first, a Sunday and the last", () => {
    const teams = [team("P", 40.5, 1, 0), team("Q", 30.5, 0, 1)];
    const results = { P: games("10-25W"), Q: games("10-25L") };
    const progress = leagueProgress(league(), teams, results);
    expect(days(progress.daily)).toEqual(["2026-10-25"]);
    expect(days(progress.weekly)).toEqual(["2026-10-25"]);
  });

  it("scores a day in the middle from each team's record through that day, fades and awards included", () => {
    // Through 11-01: P 3–1, Q 1–2.
    const expected = totalsFor([team("P", 40.5, 3, 1), team("Q", 30.5, 1, 2)]);
    const progress = leagueProgress(league(), TEAMS, RESULTS);
    expect(progress.weekly.find((point) => point.day === "2026-11-01")!.totals).toEqual(expected);
    expect(progress.daily.find((point) => point.day === "2026-11-01")!.totals).toEqual(expected);


    // Both a fade and the awards are part of those numbers.
    const lookup = indexTeams([team("P", 40.5, 3, 1), team("Q", 30.5, 1, 2)]);
    const { rows, awards } = computeStandings(league(), lookup, "projected");
    const m2 = rows.find((row) => row.managerId === "m2")!;
    expect(awards.status).toBe("projected");
    expect(m2.fadePoints).toBeGreaterThan(0);
    expect(m2.awardPoints).not.toBe(0);
  });

  it("ends on the standings from the stored records", () => {
    const progress = leagueProgress(league(), TEAMS, RESULTS);
    expect(progress.daily.at(-1)!.totals).toEqual(totalsFor(TEAMS));
    expect(progress.weekly.at(-1)!.totals).toEqual(totalsFor(TEAMS));
  });

  it("still ends on the standings when the records are ahead of the results", () => {
    const teams = [team("P", 40.5, 10, 2), team("Q", 30.5, 2, 3)];
    const progress = leagueProgress(league(), teams, RESULTS);
    expect(progress.status).toBe("ready");
    expect(progress.behind).toBe(true);
    expect(progress.daily.at(-1)!.totals).toEqual(totalsFor(teams));
    expect(progress.weekly.at(-1)!.totals).toEqual(totalsFor(teams));
  });

  it("is behind when the results disagree with a record", () => {
    const teams = [team("P", 40.5, 3, 3), team("Q", 30.5, 2, 3)];
    expect(leagueProgress(league(), teams, RESULTS).behind).toBe(true);
  });

  it("ignores games past the stored record", () => {
    const longer = { P: [...P, ...games("11-12L 11-20L")], Q: [...Q, ...games("11-15W")] };
    expect(leagueProgress(league(), TEAMS, longer)).toEqual(leagueProgress(league(), TEAMS, RESULTS));
  });

  it("never depends on undrafted teams", () => {
    const results = { ...RESULTS, Z: games("10-01W 12-20W") };
    expect(leagueProgress(league(), TEAMS, results)).toEqual(leagueProgress(league(), TEAMS, RESULTS));
  });
});

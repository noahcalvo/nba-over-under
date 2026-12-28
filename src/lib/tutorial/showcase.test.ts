import { describe, expect, it } from "vitest";
import { LANDING } from "@/config/landing";
import { indexTeams } from "@/lib/lines";
import { computeStandings } from "@/lib/standings";
import { showcaseLeague, showcaseProgress } from "./showcase";

const { managers, points } = showcaseProgress();

describe("showcaseProgress", () => {
  it("charts the demo league's four managers over a weekly season", () => {
    expect(managers).toHaveLength(4);
    expect(points.length).toBeGreaterThanOrEqual(15);
    expect(points.length).toBeLessThanOrEqual(26);
  });

  it("has days in order, ending on the last day", () => {
    const days = points.map((point) => point.day);
    expect(days).toEqual([...new Set(days)].sort());
    expect(days.at(-1)).toBe(LANDING.showcase.lastDay);
  });

  it("has a finite total for every manager at every point", () => {
    for (const point of points) {
      for (const manager of managers) expect(Number.isFinite(point.totals[manager.id])).toBe(true);
    }
  });

  it("ends on the final standings of the same season", () => {
    const { league, teams } = showcaseLeague();
    expect(league.draft.status).toBe("complete");
    const final = computeStandings(league, indexTeams(teams), "final");
    expect(points.at(-1)!.totals).toEqual(Object.fromEntries(final.rows.map((row) => [row.managerId, row.totalPoints])));
  });
});

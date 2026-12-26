import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { loadSeasonResults, refreshSeasonResults } from "@/db/results";
import { teamRecords } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { FeedError } from "@/lib/feed-error";
import type { GameLogSource, GameResult } from "@/lib/game-log/types";

const SEASON = 2027;

/** A source whose logs hold one game per letter, a day apart, starting 2026-10-21 (Central). */
function source(logs: Record<string, string | Error>): GameLogSource & { asked: string[] } {
  const s = {
    name: "ESPN",
    asked: [] as string[],
    async fetch(season: number, teamId: string) {
      s.asked.push(teamId);
      const results = logs[teamId] ?? new FeedError("Couldn't reach ESPN.");
      if (results instanceof Error) throw results;
      const games = [...results].map((result, i) => ({
        number: i + 1,
        date: `2026-10-${21 + i}T23:00:00Z`,
        opponentId: null,
        home: null,
        result: result as GameResult,
      }));
      return { season, teamId, games };
    },
  };
  return s;
}

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

async function setRecord(teamId: string, wins: number, losses: number, season = SEASON) {
  await db
    .insert(teamRecords)
    .values({ season, teamId, wins, losses })
    .onConflictDoUpdate({ target: [teamRecords.season, teamRecords.teamId], set: { wins, losses } });
}

describe("refreshSeasonResults", () => {
  it("stores every team that has a record", async () => {
    await setRecord("BOS", 1, 1);
    await setRecord("MIN", 1, 0);
    expect(await refreshSeasonResults(db, SEASON, source({ BOS: "WL", MIN: "W" }))).toEqual({
      updated: ["BOS", "MIN"],
      failed: [],
    });
    expect(await loadSeasonResults(db, SEASON)).toEqual({
      BOS: [
        { day: "2026-10-21", result: "W" },
        { day: "2026-10-22", result: "L" },
      ],
      MIN: [{ day: "2026-10-21", result: "W" }],
    });
  });

  it("fetches only the teams whose record moved", async () => {
    await setRecord("BOS", 1, 0);
    await setRecord("MIN", 1, 0);
    await refreshSeasonResults(db, SEASON, source({ BOS: "W", MIN: "W" }));

    const idle = source({});
    expect(await refreshSeasonResults(db, SEASON, idle)).toEqual({ updated: [], failed: [] });
    expect(idle.asked).toEqual([]);

    await setRecord("MIN", 2, 0);
    const next = source({ MIN: "WW" });
    expect(await refreshSeasonResults(db, SEASON, next)).toEqual({ updated: ["MIN"], failed: [] });
    expect(next.asked).toEqual(["MIN"]);
    expect((await loadSeasonResults(db, SEASON)).MIN).toHaveLength(2);
  });

  it("saves the other teams when one fails, and retries it next time", async () => {
    await setRecord("BOS", 1, 0);
    await setRecord("MIN", 1, 0);
    expect(await refreshSeasonResults(db, SEASON, source({ BOS: "W" }))).toEqual({ updated: ["BOS"], failed: ["MIN"] });
    expect(Object.keys(await loadSeasonResults(db, SEASON))).toEqual(["BOS"]);

    const next = source({ MIN: "W" });
    expect(await refreshSeasonResults(db, SEASON, next)).toEqual({ updated: ["MIN"], failed: [] });
    expect(next.asked).toEqual(["MIN"]);
  });

  it("fails a team whose completed games have no dates", async () => {
    await setRecord("BOS", 1, 0);
    const undated: GameLogSource = {
      name: "Mock data",
      async fetch(season, teamId) {
        return { season, teamId, games: [{ number: 1, date: null, opponentId: null, home: null, result: "W" }] };
      },
    };
    expect(await refreshSeasonResults(db, SEASON, undated)).toEqual({ updated: [], failed: ["BOS"] });
    expect(await loadSeasonResults(db, SEASON)).toEqual({});
  });

  it("saves a log that is still short of the record", async () => {
    await setRecord("BOS", 3, 0);
    expect(await refreshSeasonResults(db, SEASON, source({ BOS: "W" }))).toEqual({ updated: ["BOS"], failed: [] });
    expect((await loadSeasonResults(db, SEASON)).BOS).toHaveLength(1);
  });

  it("never replaces stored games with a log that has fewer", async () => {
    await setRecord("BOS", 2, 0);
    await refreshSeasonResults(db, SEASON, source({ BOS: "WW" }));
    await setRecord("BOS", 3, 0);
    expect(await refreshSeasonResults(db, SEASON, source({ BOS: "W" }))).toEqual({ updated: [], failed: ["BOS"] });
    expect((await loadSeasonResults(db, SEASON)).BOS).toHaveLength(2);
  });

  it("keeps seasons apart", async () => {
    await setRecord("BOS", 1, 0);
    await setRecord("BOS", 0, 1, 2026);
    await refreshSeasonResults(db, SEASON, source({ BOS: "W" }));
    expect(await loadSeasonResults(db, 2026)).toEqual({});
    await refreshSeasonResults(db, 2026, source({ BOS: "L" }));
    expect((await loadSeasonResults(db, SEASON)).BOS).toEqual([{ day: "2026-10-21", result: "W" }]);
    expect((await loadSeasonResults(db, 2026)).BOS).toEqual([{ day: "2026-10-21", result: "L" }]);
  });
});

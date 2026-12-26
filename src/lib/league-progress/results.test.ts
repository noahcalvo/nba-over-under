import { describe, expect, it } from "vitest";
import type { Game, GameLog } from "@/lib/game-log/types";
import {
  coversRecord,
  dayResults,
  decodeResults,
  encodeResults,
  recordThrough,
  staleTeams,
  type DayResult,
} from "./results";

const game = (number: number, date: string | null, result: Game["result"]): Game => ({
  number,
  date,
  opponentId: null,
  home: null,
  result,
});
const log = (games: Game[]): GameLog => ({ season: 2027, teamId: "BOS", games });

const RESULTS: DayResult[] = [
  { day: "2026-10-21", result: "W" },
  { day: "2026-10-23", result: "L" },
  { day: "2026-10-25", result: "W" },
];

describe("dayResults", () => {
  it("puts each completed game on its Central day", () => {
    expect(
      dayResults(log([game(1, "2026-10-22T02:30:00Z", "W"), game(2, "2026-10-23T23:00:00Z", "L")])),
    ).toEqual([
      { day: "2026-10-21", result: "W" },
      { day: "2026-10-23", result: "L" },
    ]);
  });

  it("keeps two games on one day", () => {
    expect(
      dayResults(log([game(1, "2026-10-21T18:00:00Z", "W"), game(2, "2026-10-22T02:00:00Z", "L")])),
    ).toEqual([
      { day: "2026-10-21", result: "W" },
      { day: "2026-10-21", result: "L" },
    ]);
  });

  it("drops upcoming games, dated or not", () => {
    expect(dayResults(log([game(1, "2026-10-22T02:30:00Z", "W"), game(2, null, null)]))).toEqual([
      { day: "2026-10-21", result: "W" },
    ]);
  });

  it("is null when a completed game has no date", () => {
    expect(dayResults(log([game(1, "2026-10-22T02:30:00Z", "W"), game(2, null, "L")]))).toBeNull();
  });
});

describe("encodeResults / decodeResults", () => {
  it("round-trips", () => {
    expect(encodeResults(RESULTS)).toBe("2026-10-21W,2026-10-23L,2026-10-25W");
    expect(decodeResults(encodeResults(RESULTS))).toEqual(RESULTS);
  });

  it("writes no games as an empty string", () => {
    expect(encodeResults([])).toBe("");
    expect(decodeResults("")).toEqual([]);
  });
});

describe("recordThrough", () => {
  it("includes the games of that day", () => {
    expect(recordThrough(RESULTS, "2026-10-20")).toEqual({ wins: 0, losses: 0 });
    expect(recordThrough(RESULTS, "2026-10-23")).toEqual({ wins: 1, losses: 1 });
    expect(recordThrough(RESULTS, "2026-10-24")).toEqual({ wins: 1, losses: 1 });
    expect(recordThrough(RESULTS, "2026-10-30")).toEqual({ wins: 2, losses: 1 });
  });
});

describe("coversRecord", () => {
  it("is true when the first games played give the record, even with later games", () => {
    expect(coversRecord(RESULTS, { wins: 2, losses: 1 })).toBe(true);
    expect(coversRecord(RESULTS, { wins: 1, losses: 1 })).toBe(true);
    expect(coversRecord([], { wins: 0, losses: 0 })).toBe(true);
  });

  it("is false when games are missing or the wins differ", () => {
    expect(coversRecord(RESULTS, { wins: 3, losses: 1 })).toBe(false);
    expect(coversRecord(RESULTS, { wins: 0, losses: 2 })).toBe(false);
    expect(coversRecord([], { wins: 1, losses: 0 })).toBe(false);
  });
});

describe("staleTeams", () => {
  it("lists only the teams whose results don't cover their record", () => {
    const records = {
      BOS: { wins: 2, losses: 1 },
      MIN: { wins: 1, losses: 0 },
      NYK: { wins: 0, losses: 0 },
      ORL: { wins: 0, losses: 2 },
    };
    expect(staleTeams(records, { BOS: RESULTS, ORL: RESULTS })).toEqual(["MIN", "ORL"]);
  });
});

import type { GameLog, GameResult } from "@/lib/game-log/types";
import { gameDayOf } from "@/lib/nba-schedule/game-day";
import type { SeasonRecords, TeamRecord } from "@/lib/records/types";
import { gamesPlayed } from "@/lib/scoring";
import type { TeamId } from "@/lib/types";

export interface DayResult {
  /** Central game day, `YYYY-MM-DD`. */
  day: string;
  result: GameResult;
}

/** teamId → completed games, in game-number order. */
export type SeasonResults = Readonly<Record<TeamId, readonly DayResult[]>>;

/** A log's completed games; null when one of them has no date. */
export function dayResults(log: GameLog): DayResult[] | null {
  const results: DayResult[] = [];
  for (const game of log.games) {
    if (game.result === null) continue;
    if (game.date === null) return null;
    results.push({ day: gameDayOf(game.date), result: game.result });
  }
  return results;
}

/** The stored form: `"2026-10-21W,2026-10-23L"`, or `""` for no games. */
export function encodeResults(results: readonly DayResult[]): string {
  return results.map(({ day, result }) => `${day}${result}`).join(",");
}

export function decodeResults(text: string): DayResult[] {
  if (text === "") return [];
  return text.split(",").map((game) => ({ day: game.slice(0, -1), result: game.slice(-1) as GameResult }));
}

function tally(results: readonly DayResult[]): TeamRecord {
  const wins = results.filter((game) => game.result === "W").length;
  return { wins, losses: results.length - wins };
}

/** The record after every game up to and including `day`. */
export function recordThrough(results: readonly DayResult[], day: string): TeamRecord {
  return tally(results.filter((game) => game.day <= day));
}

/** True when the first games, as many as the record has played, give that record. Later games are allowed. */
export function coversRecord(results: readonly DayResult[], record: TeamRecord): boolean {
  const played = gamesPlayed(record);
  return results.length >= played && tally(results.slice(0, played)).wins === record.wins;
}

/** Teams whose results don't add up to their record. */
export function staleTeams(records: SeasonRecords, results: SeasonResults): TeamId[] {
  return Object.entries(records)
    .filter(([teamId, record]) => !coversRecord(results[teamId] ?? [], record))
    .map(([teamId]) => teamId);
}

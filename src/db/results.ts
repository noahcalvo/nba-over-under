import { eq, sql } from "drizzle-orm";
import type { GameLogSource } from "@/lib/game-log/types";
import {
  dayResults,
  decodeResults,
  encodeResults,
  staleTeams,
  type SeasonResults,
} from "@/lib/league-progress/results";
import type { TeamId } from "@/lib/types";
import type { Db, Tx } from "./client";
import { loadSeasonRecords } from "./records";
import { teamResults } from "./schema";

export async function loadSeasonResults(db: Db | Tx, season: number): Promise<SeasonResults> {
  const rows = await db.select().from(teamResults).where(eq(teamResults.season, season));
  return Object.fromEntries(rows.map((row) => [row.teamId, decodeResults(row.games)]));
}

/**
 * Brings a season's results up to its stored records: reads from `source` only the teams whose results don't add up to
 * their record, outside any transaction. A team that fails, or whose log has fewer games than stored, keeps what it had
 * and is tried again next time.
 */
export async function refreshSeasonResults(
  db: Db,
  season: number,
  source: GameLogSource,
): Promise<{ updated: TeamId[]; failed: TeamId[] }> {
  const [records, stored] = await Promise.all([loadSeasonRecords(db, season), loadSeasonResults(db, season)]);
  const stale = staleTeams(records, stored).sort();
  const reads = await Promise.allSettled(stale.map(async (teamId) => dayResults(await source.fetch(season, teamId))));

  const rows: { season: number; teamId: TeamId; games: string; updatedAt: Date }[] = [];
  const failed: TeamId[] = [];
  const updatedAt = new Date();
  stale.forEach((teamId, i) => {
    const read = reads[i];
    const results = read.status === "fulfilled" ? read.value : null;
    if (results === null || results.length < (stored[teamId]?.length ?? 0)) failed.push(teamId);
    else rows.push({ season, teamId, games: encodeResults(results), updatedAt });
  });
  if (rows.length > 0) {
    await db
      .insert(teamResults)
      .values(rows)
      .onConflictDoUpdate({
        target: [teamResults.season, teamResults.teamId],
        set: { games: sql`excluded.games`, updatedAt: sql`excluded.updated_at` },
      });
  }
  return { updated: rows.map((row) => row.teamId), failed };
}

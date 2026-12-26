import "server-only";
import { loadSeasonResults, refreshSeasonResults } from "@/db/results";
import { leagueProgress, type LeagueProgress } from "@/lib/league-progress/progress";
import { seasonEndYear } from "@/lib/records/season";
import type { League, Team } from "@/lib/types";
import { getDb } from "@/server/db";
import { freshGameLogSource } from "@/server/game-log";

/** Run after a records refresh. Never rejects: the records stand whatever happens here. */
export async function syncSeasonResults(season: number): Promise<void> {
  // Mock games have no dates.
  if (process.env.RECORD_SOURCE === "static") return;
  try {
    const { failed } = await refreshSeasonResults(await getDb(), season, freshGameLogSource);
    if (failed.length > 0) console.error(`Game results not updated for ${season}: ${failed.join(", ")}`);
  } catch (error) {
    console.error("Game results sync failed", error);
  }
}

/** The Overview chart's points. Never rejects: null means the read failed. */
export async function readLeagueProgress(league: League, teams: Team[]): Promise<LeagueProgress | null> {
  try {
    const season = seasonEndYear(league.seasonLabel);
    if (season === null) return null;
    // Before the picks are final there is nothing to plot, so nothing is read.
    const picksFinal = league.draft.status === "fades" || league.draft.status === "complete";
    const results = picksFinal ? await loadSeasonResults(await getDb(), season) : {};
    return leagueProgress(league, teams, results);
  } catch (error) {
    console.error("League progress read failed", error);
    return null;
  }
}

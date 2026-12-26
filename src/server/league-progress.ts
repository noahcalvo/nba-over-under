import "server-only";
import { refreshSeasonResults } from "@/db/results";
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

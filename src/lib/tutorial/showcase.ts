import { LANDING } from "@/config/landing";
import { SCORING } from "@/config/scoring";
import { tutorialTeams } from "@/data/tutorial-league";
import { leagueProgress, type ProgressPoint } from "@/lib/league-progress/progress";
import type { SeasonResults as DatedResults } from "@/lib/league-progress/results";
import { daysBetween, shiftGameDay } from "@/lib/nba-schedule/game-day";
import type { League, Manager, Team } from "@/lib/types";
import { openDemoDraft } from "./opening";
import { draftSeed, simulateSeason, teamsAt } from "./season";
import { applyTutorialCommand } from "./session";
import { nextSimulatedFade, simulateAll } from "./simulation";

// The season behind the landing page's chart: the demo league drafted, faded and played through on invented dates.
// Deterministic, so every visitor sees the same lines.

/** Game `index` (from 0) of a season spread evenly over the showcase's days. */
function gameDay(index: number): string {
  const { firstDay, lastDay } = LANDING.showcase;
  const span = daysBetween(firstDay, lastDay);
  return shiftGameDay(firstDay, Math.round((index * span) / (SCORING.seasonGames - 1)));
}

/** The completed demo league, its teams' records after the season, and every game with the day it was played. */
export function showcaseLeague(): { league: League; teams: Team[]; results: DatedResults } {
  const teams = tutorialTeams();
  let league = simulateAll(openDemoDraft(LANDING.showcase.opening), teams, "draft");
  // Nobody is watching as the viewer here, so their fade is simulated too.
  for (let next = nextSimulatedFade(league, teams, ""); next; next = nextSimulatedFade(league, teams, "")) {
    const result = applyTutorialCommand(league, next.actorId, next.command);
    if (!result.ok) throw new Error(`showcase fade refused: ${result.error}`);
    league = result.value;
  }
  const season = simulateSeason(teams, draftSeed(league.draft));
  const results: DatedResults = Object.fromEntries(
    Object.entries(season).map(([teamId, games]) => [teamId, games.map((result, i) => ({ day: gameDay(i), result }))]),
  );
  return { league, teams: teamsAt(teams, season, SCORING.seasonGames), results };
}

/** Each manager's projected total, week by week, once there are enough games to read. */
export function showcaseProgress(): { managers: Manager[]; points: ProgressPoint[] } {
  const { league, teams, results } = showcaseLeague();
  const from = gameDay(LANDING.showcase.minGames - 1);
  const points = leagueProgress(league, teams, results).weekly.filter((point) => point.day >= from);
  return { managers: league.managers, points };
}

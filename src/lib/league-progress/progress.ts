import { LEAGUE_PROGRESS } from "@/config/league-progress";
import { coversRecord, recordThrough, type DayResult, type SeasonResults } from "@/lib/league-progress/results";
import { indexTeams } from "@/lib/lines";
import { daysBetween, shiftGameDay } from "@/lib/nba-schedule/game-day";
import { gamesPlayed } from "@/lib/scoring";
import { computeStandings, type ScoringInput, type Standings } from "@/lib/standings";
import type { Team, TeamId } from "@/lib/types";

export type ProgressStatus = "draft" | "no_games" | "no_history" | "ready";

export interface ProgressPoint {
  /** Central game day, `YYYY-MM-DD`. */
  day: string;
  /** Manager id → projected total, unrounded. */
  totals: Readonly<Record<string, number>>;
}

export interface LeagueProgress {
  status: ProgressStatus;
  daily: ProgressPoint[];
  weekly: ProgressPoint[];
  /** A drafted team's stored results don't add up to its record, so recent days may be missing. */
  behind: boolean;
}

function isSunday(day: string): boolean {
  return new Date(`${day}T12:00:00Z`).getUTCDay() === 0;
}

/** `first`, `first + 1`, …, `last`. */
function daysThrough(first: string, last: string): string[] {
  return Array.from({ length: daysBetween(first, last) + 1 }, (_, i) => shiftGameDay(first, i));
}

function totalsOf(standings: Standings): Record<string, number> {
  return Object.fromEntries(standings.rows.map((row) => [row.managerId, row.totalPoints]));
}

function empty(status: Exclude<ProgressStatus, "ready">, behind = false): LeagueProgress {
  return { status, daily: [], weekly: [], behind };
}

/**
 * Every manager's projected total over the season: the projected standings from each team's record through a day, with
 * the league's picks and lines. The last day uses the stored records, so it equals the standings on the page.
 */
export function leagueProgress(league: ScoringInput, teams: readonly Team[], results: SeasonResults): LeagueProgress {
  const lookup = indexTeams(teams);
  const current = computeStandings(league, lookup, "projected");
  const pending = current.awards.pendingReason;
  if (pending === "draft") return empty("draft");
  if (pending === "no_games") return empty("no_games");

  let behind = false;
  const drafted = new Map<TeamId, readonly DayResult[]>();
  for (const teamId of new Set(league.draft.picks.map((pick) => pick.teamId))) {
    const team = lookup[teamId]!;
    const all = results[teamId] ?? [];
    if (!coversRecord(all, team)) behind = true;
    // Results may be newer than the stored record; the chart never runs ahead of it.
    drafted.set(teamId, all.slice(0, gamesPlayed(team)));
  }
  const series = [...drafted.values()];
  if (series.some((games) => games.length === 0)) return empty("no_history", true);

  const start = series.map((games) => games[0]!.day).reduce((a, b) => (a > b ? a : b));
  const end = series.map((games) => games.at(-1)!.day).reduce((a, b) => (a > b ? a : b));

  const points = new Map<string, ProgressPoint>();
  const pointOn = (day: string): ProgressPoint => {
    let point = points.get(day);
    if (!point) {
      point = { day, totals: totalsOf(day === end ? current : standingsOn(day)) };
      points.set(day, point);
    }
    return point;
  };
  const standingsOn = (day: string): Standings => {
    const asOf = { ...lookup };
    for (const [teamId, games] of drafted) asOf[teamId] = { ...lookup[teamId]!, ...recordThrough(games, day) };
    return computeStandings(league, asOf, "projected");
  };

  const earliestDaily = shiftGameDay(end, 1 - LEAGUE_PROGRESS.recentDays);
  const daily = daysThrough(start > earliestDaily ? start : earliestDaily, end);
  const weekly = daysThrough(start, end).filter((day) => day === start || day === end || isSunday(day));
  return { status: "ready", daily: daily.map(pointOn), weekly: weekly.map(pointOn), behind };
}

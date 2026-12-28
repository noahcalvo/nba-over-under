"use client";

import { LeagueProgressChart } from "@/components/overview/LeagueProgressChart";
import { Legend } from "@/components/overview/LeagueProgressPanel";
import type { LineStyle } from "@/lib/league-progress/line-styles";
import type { ProgressPoint } from "@/lib/league-progress/progress";
import type { Manager, TeamId } from "@/lib/types";
import { LANDING_WIDTH } from "./layout";

type Lines = Readonly<Record<string, LineStyle>>;

/** A simulated demo season, and each manager's line: with no team chosen, and for each team the visitor may choose. */
export interface Showcase {
  managers: Manager[];
  points: ProgressPoint[];
  lines: Lines;
  teamLines: Readonly<Record<TeamId, Lines>>;
}

/** What the season does to a draft: the Overview's own chart. The visitor's line takes their team's color and logo. */
export function SeasonSection({ season, team }: { season: Showcase; team: TeamId | null }) {
  const lines = (team && season.teamLines[team]) || season.lines;
  return (
    <section className={`mt-14 grid gap-x-16 gap-y-6 lg:mt-22 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] ${LANDING_WIDTH}`}>
      <div>
        <h2 className="font-title text-4xl font-bold leading-tight lg:text-5xl">Every game moves the standings.</h2>
        <p className="mt-4 text-fog-300">
          A win in January helps whoever has that Over and hurts whoever has the Under. You also get one fade: name a
          rival&rsquo;s pick you think will miss, and collect if you&rsquo;re right.
        </p>
      </div>
      <figure className="flex min-h-96 min-w-0 flex-col">
        <LeagueProgressChart points={season.points} managers={season.managers} lines={lines} />
        <Legend totals={season.points.at(-1)!.totals} managers={season.managers} lines={lines} />
        <figcaption className="mt-3 text-center text-sm text-fog-400">
          A simulated season, played by the demo league.
        </figcaption>
      </figure>
    </section>
  );
}

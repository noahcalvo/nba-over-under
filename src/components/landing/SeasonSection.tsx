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
    <section className={`grid gap-x-8 gap-y-5 py-12 sm:py-16 lg:grid-cols-[21rem_1fr] ${LANDING_WIDTH}`}>
      <div>
        <h2 className="font-title text-4xl font-bold leading-tight sm:text-5xl">Every game moves the standings.</h2>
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

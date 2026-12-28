"use client";

import type { MouseEvent } from "react";
import { TeamTrim } from "@/components/theme/TeamTrim";
import type { TeamId } from "@/lib/types";
import type { LandingTeam } from "./layout";

const GRID = {
  wall: "grid-cols-5 sm:grid-cols-6 lg:grid-cols-10",
  strip: "grid-cols-6 sm:grid-cols-10 lg:grid-cols-30",
} as const;

/**
 * Every team as a tile of its own pattern, edge to edge across the page: the opening wall with names, or the thin strip
 * for changing team. Buttons, not radios: arrow keys on radios would change the whole page's look at every press.
 */
export function TeamWall({
  variant,
  teams,
  current,
  onChoose,
}: {
  variant: keyof typeof GRID;
  teams: LandingTeam[];
  current: TeamId | null;
  onChoose: (team: LandingTeam, event: MouseEvent<HTMLElement>) => void;
}) {
  return (
    <ul className={`grid ${GRID[variant]}`}>
      {teams.map((team) => (
        <li key={team.id} className="min-w-0">
          <button
            type="button"
            data-team={team.id}
            aria-label={`${team.city} ${team.name}`}
            aria-pressed={team.id === current}
            title={`${team.city} ${team.name}`}
            onClick={(event) => onChoose(team, event)}
            className="group relative block w-full cursor-pointer bg-ink-950 text-left text-accent outline-none after:pointer-events-none after:absolute after:inset-0 after:border-fog-50 hover:after:border-2 focus-visible:after:border-4 aria-pressed:after:border-4"
          >
            <TeamTrim placement={variant} />
            {variant === "wall" ? (
              <span className="block truncate px-1 py-1.5 font-display text-[min(3.5vw,1.125rem)] leading-5 font-semibold sm:px-2.5 sm:py-2 sm:text-lg sm:leading-none">
                {team.name}
              </span>
            ) : (
              // Shown when the patterns aren't (more contrast, forced colors).
              <span className="hidden truncate px-1 py-3 text-center text-sm font-semibold contrast-more:block forced-colors:block">
                {team.id}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

import type { TeamInfo } from "@/lib/types";

/** The landing page's column; the walls of team tiles run the full width of the page instead. */
export const LANDING_WIDTH = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10";

/** The page's heading, which takes the focus when the team changes. */
export const LANDING_TITLE_ID = "landing-title";

/** What the page says about a team. */
export interface LandingTeam extends Pick<TeamInfo, "id" | "city" | "name" | "prevWins"> {
  /** The demo's line. */
  line: number;
  /** Why the team's look is what it is. */
  story: string;
}

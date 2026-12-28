/** The signed-out landing page: the season behind its chart, and how long switching teams takes. */
export const LANDING = {
  /** The simulated season the chart shows, played by the demo league (`src/lib/tutorial/showcase.ts`). */
  showcase: {
    /** Calendar days the 82 games are spread over (`YYYY-MM-DD`). */
    firstDay: "2026-10-20",
    lastDay: "2027-04-11",
    /** The chart starts once every team has played this many games: pace over fewer swings too wildly to read. */
    minGames: 15,
    /** Manager id → the favorite team whose color and logo their line takes. */
    favorites: { m2: "LAL", m3: "CHI", m4: "BOS" },
    /** The pick the demo season is drafted from. This one makes a close race: the lead changes often, to the last week. */
    opening: { teamId: "DET", side: "OVER" },
  },
  /** How long the new team's look takes to spread across the page. */
  wipeMs: 620,
  /** The longest a choice waits for the team's title face and the stage before showing it anyway. */
  assetWaitMs: 700,
} as const;

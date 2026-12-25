import type { TeamId } from "@/lib/types";

/**
 * The teams with a theme in THEMES, for client code that mustn't bundle the theme data. A test keeps the two equal.
 */
export const THEMED_TEAM_IDS: readonly TeamId[] = ["MIN"];

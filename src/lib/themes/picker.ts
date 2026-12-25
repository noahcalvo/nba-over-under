import { TEAM_INFO } from "@/data/teams";
import type { TeamId } from "@/lib/types";
import { THEMES } from "./themes";
import type { TeamTheme } from "./types";

/** A tile of the favorite team picker. */
export interface PickerTeam {
  teamId: TeamId;
  city: string;
  name: string;
  story: string;
}

/**
 * The teams that have a theme, in alphabetical order by city, then name. Server only in practice: it bundles the theme
 * data, so client code imports the type alone.
 */
export function pickerTeams(themes: readonly TeamTheme[] = Object.values(THEMES)): PickerTeam[] {
  return themes
    .map((theme) => {
      const team = TEAM_INFO.find((info) => info.id === theme.teamId);
      if (!team) throw new Error(`No team "${theme.teamId}"`);
      return { teamId: theme.teamId, city: team.city, name: team.name, story: theme.story };
    })
    .sort((a, b) => a.city.localeCompare(b.city, "en") || a.name.localeCompare(b.name, "en"));
}

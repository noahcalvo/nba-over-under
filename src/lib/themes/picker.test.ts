import { describe, expect, it } from "vitest";
import type { TeamId } from "@/lib/types";
import { pickerTeams } from "./picker";
import { THEMES } from "./themes";
import type { TeamTheme } from "./types";

/** A list of themes for these teams; only the id and story matter to the picker. */
function themesFor(...ids: TeamId[]): TeamTheme[] {
  return ids.map((teamId) => ({ ...THEMES.MIN, teamId, story: `The story of ${teamId}.` }));
}

describe("pickerTeams", () => {
  it("sorts by city, then name, starting with Atlanta", () => {
    const teams = pickerTeams(themesFor("MIN", "LAL", "MEM", "LAC", "ATL"));
    expect(teams.map((team) => team.teamId)).toEqual(["ATL", "LAC", "LAL", "MEM", "MIN"]);
  });

  it("takes the city and name from the team data and the story from the theme", () => {
    expect(pickerTeams(themesFor("LAC"))).toEqual([
      { teamId: "LAC", city: "LA", name: "Clippers", story: "The story of LAC." },
    ]);
  });

  it("offers only the teams that have a theme", () => {
    expect(pickerTeams().map((team) => team.teamId).sort()).toEqual(Object.keys(THEMES).sort());
  });

  it("gives every team a story of one sentence", () => {
    for (const { story } of pickerTeams()) {
      expect(story.trim()).toBe(story);
      // One closing mark, at the end. A dot inside a name ("Dr. Jack") is not the end of a sentence.
      expect(story).toMatch(/^.+[.!?]$/);
      expect(story.split(/(?<!\b(?:Dr|St|Mr))[.!?]\s+(?=[A-Z])/)).toHaveLength(1);
    }
  });
});

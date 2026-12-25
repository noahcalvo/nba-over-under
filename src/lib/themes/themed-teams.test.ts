import { describe, expect, it } from "vitest";
import { TEAM_IDS } from "@/data/teams";
import { THEMED_TEAM_IDS } from "./themed-teams";
import { THEMES } from "./themes";

describe("THEMED_TEAM_IDS", () => {
  it("names exactly the teams that have a theme", () => {
    expect([...THEMED_TEAM_IDS].sort()).toEqual(Object.keys(THEMES).sort());
  });

  it("names only real teams", () => {
    expect(THEMED_TEAM_IDS.filter((id) => !TEAM_IDS.has(id))).toEqual([]);
  });
});

describe("THEMES", () => {
  it("has a theme for each of the 30 teams and no other", () => {
    expect(TEAM_IDS.size).toBe(30);
    expect(Object.keys(THEMES).sort()).toEqual([...TEAM_IDS].sort());
  });
});

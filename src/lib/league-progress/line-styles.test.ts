import { describe, expect, it } from "vitest";
import { LEAGUE_PROGRESS } from "@/config/league-progress";
import { lineStyles, readable } from "@/lib/league-progress/line-styles";
import { contrast, okLabDistance } from "@/lib/themes/color";
import { THEMES } from "@/lib/themes/themes";
import { DEFAULT_TOKENS, themeTokens } from "@/lib/themes/tokens";

const seats = (count: number) => Array.from({ length: count }, (_, seat) => ({ id: `m${seat + 1}`, seat }));

/** Same dash and a close color: two lines nobody can tell apart. */
function lookalikes(styles: ReturnType<typeof lineStyles>): string[] {
  const all = Object.entries(styles);
  return all.flatMap(([a, x], i) =>
    all
      .slice(i + 1)
      .filter(([, y]) => x.dash === y.dash && okLabDistance(x.color, y.color) < LEAGUE_PROGRESS.minColorDistance)
      .map(([b]) => `${a}/${b}`),
  );
}

describe("lineStyles", () => {
  it("uses the favorite team's main color and names the team for its logo", () => {
    const styles = lineStyles(seats(1), { m1: "PHX" });
    expect(styles.m1).toMatchObject({ color: THEMES.PHX.brand, dash: null, team: { id: "PHX" } });
  });

  it("takes another of the team's colors when an earlier line looks like its main one", () => {
    const styles = lineStyles(seats(2), { m1: "HOU", m2: "ATL" });
    expect(styles.m1.color).toBe(readable(THEMES.HOU.brand));
    expect(styles.m2.color).toBe(readable(THEMES.ATL.accent));
  });

  it("tells managers with the same team apart", () => {
    const four = { m1: "BKN", m2: "BKN", m3: "BKN", m4: "BKN" };
    expect(lookalikes(lineStyles(seats(4), four))).toEqual([]);
    for (const team of Object.keys(THEMES)) {
      expect(lookalikes(lineStyles(seats(4), { m1: team, m2: team, m3: team, m4: team })), team).toEqual([]);
    }
  });

  it("gives managers without a team a distinct seat color and no logo", () => {
    const styles = lineStyles(seats(4), {});
    expect(Object.values(styles).map((style) => style.team)).toEqual([null, null, null, null]);
    expect(Object.values(styles).map((style) => style.dash)).toEqual([null, null, null, null]);
    expect(lookalikes(styles)).toEqual([]);
  });

  it("keeps a team's color when a seat color would clash with it", () => {
    const styles = lineStyles(seats(2), { m2: "MIN" });
    expect(styles.m2.color).toBe(readable(THEMES.MIN.brand));
    expect(lookalikes(styles)).toEqual([]);
  });

  it("doesn't depend on the draft order", () => {
    const favorites = { m1: "HOU", m2: "ATL", m3: "CHI" };
    const reordered = [2, 0, 1].map((index, seat) => ({ ...seats(3)[index]!, seat }));
    expect(lineStyles(reordered, favorites)).toEqual(lineStyles(seats(3), favorites));
  });

  it("ignores a team it doesn't know", () => {
    expect(lineStyles(seats(1), { m1: "XXX" }).m1.team).toBeNull();
  });

  it("is readable on every panel, for every team", () => {
    const surfaces = [DEFAULT_TOKENS["ink-850"], ...Object.values(THEMES).map((theme) => themeTokens(theme)["ink-850"])];
    for (const team of Object.keys(THEMES)) {
      for (const { color } of Object.values(lineStyles(seats(3), { m1: team, m2: team, m3: team }))) {
        for (const surface of surfaces) expect(contrast(color, surface)).toBeGreaterThanOrEqual(LEAGUE_PROGRESS.minLineContrast);
      }
    }
  });
});

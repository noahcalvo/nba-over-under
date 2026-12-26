import { LEAGUE_PROGRESS } from "@/config/league-progress";
import { TEAM_INFO } from "@/data/teams";
import { managerNumber } from "@/lib/league/managers";
import { contrast, mix, okLabDistance } from "@/lib/themes/color";
import { THEMES } from "@/lib/themes/themes";
import { DEFAULT_TOKENS, themeTokens } from "@/lib/themes/tokens";
import type { Manager, TeamId, TeamInfo } from "@/lib/types";

/** How a manager's line is drawn. Computed on the server: it reads the theme data, which stays out of the page. */
export interface LineStyle {
  color: string;
  /** SVG dash pattern; null is solid. */
  dash: string | null;
  /** The manager's favorite team, whose logo ends the line. */
  team: Pick<TeamInfo, "id" | "nbaId" | "color"> | null;
}

/** For managers without a favorite team: the avatar colors, brighter and further apart. */
const SEAT_LINES = [
  "#2f6bea", "#1fae62", "#86d8ff", "#b679ff", "#f0692e", "#f0609a",
  "#1fa3bd", "#d6a312", "#a9b4c2", "#d65cf0", "#8fc92b", "#c08a6e",
];

const DASHES = [null, "8 5", "2 5", "12 4 2 4"];

/** The panel color of every look a viewer can have. */
const SURFACES = [DEFAULT_TOKENS["ink-850"], ...Object.values(THEMES).map((theme) => themeTokens(theme)["ink-850"])];

/** The color, lightened just enough to show on every panel. */
export function readable(color: string): string {
  let share = 0;
  let result = color;
  while (SURFACES.some((surface) => contrast(result, surface) < LEAGUE_PROGRESS.minLineContrast)) {
    share += 0.05;
    result = mix(color, "#ffffff", share);
  }
  return result;
}

/**
 * Manager id → line. A manager's line takes their favorite team's main color, or its next one when an earlier manager's
 * looks like it; when all of them do, a dash pattern tells them apart. Decided in manager-number order, teams first, so
 * a line never changes with the standings or the draft order.
 */
export function lineStyles(
  managers: readonly Pick<Manager, "id" | "seat">[],
  favorites: Readonly<Record<string, TeamId>>,
): Record<string, LineStyle> {
  const styles: Record<string, LineStyle> = {};
  const used: string[] = [];
  const nearest = (color: string) => Math.min(...used.map((other) => okLabDistance(color, other)), Infinity);

  const add = (manager: Pick<Manager, "id">, colors: readonly string[], team: LineStyle["team"]) => {
    const candidates = colors.map(readable);
    const color =
      candidates.find((candidate) => nearest(candidate) >= LEAGUE_PROGRESS.minColorDistance) ??
      candidates.reduce((best, candidate) => (nearest(candidate) > nearest(best) ? candidate : best));
    const alike = used.filter((other) => okLabDistance(color, other) < LEAGUE_PROGRESS.minColorDistance).length;
    styles[manager.id] = { color, dash: DASHES[alike % DASHES.length]!, team };
    used.push(color);
  };

  const ordered = [...managers].sort((a, b) => managerNumber(a) - managerNumber(b));
  const teamOf = (manager: Pick<Manager, "id">) => TEAM_INFO.find((team) => team.id === favorites[manager.id]);
  for (const manager of ordered) {
    const team = teamOf(manager);
    const theme = team && THEMES[team.id];
    if (!theme) continue;
    add(manager, [theme.brand, theme.accent, theme.tint], { id: team.id, nbaId: team.nbaId, color: team.color });
  }
  for (const manager of ordered) {
    if (styles[manager.id]) continue;
    const own = (managerNumber(manager) - 1) % SEAT_LINES.length;
    add(manager, [...SEAT_LINES.slice(own), ...SEAT_LINES.slice(0, own)], null);
  }
  return styles;
}

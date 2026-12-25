import { THEME } from "@/config/theme";
import { contrast, okLabDistance, over } from "./color";
import { FIXED_COLORS } from "./tokens";
import type { ThemeTokens } from "./types";

export interface RuleFailure {
  rule: "text" | "button" | "shape" | "distinct";
  pair: string;
  /** The contrast ratio, or for `distinct` the OKLab distance; unrounded. */
  value: number;
}

/** One rule applied to one pair, passing or not. */
export interface RuleCheck extends RuleFailure {
  /** The lowest passing value. */
  min: number;
}

interface Surface {
  name: string;
  color: string;
}

// The alphas below mirror component classes; change them together.

/** `bg-accent/15`: the "Unsaved changes" pill in `draft/DraftOrderPanel`. */
const ACCENT_PILL_ALPHA = 0.15;

/** `bg-positive/…`, `bg-negative/…`: `ui/Badge` (10), `nba/FormChips` and `nba/RecentGames` (15). */
const MEANING_TINT_ALPHAS = [0.1, 0.15];

/** The Over and Under frames inside a panel, each with the text color of its own side. */
const FRAMES = [
  // `bg-over/[0.06]` and `bg-under/[0.08]`: `rosters/RosterGroup`.
  { fill: "over", alpha: 0.06, side: "over" },
  { fill: "under", alpha: 0.08, side: "under" },
  // `bg-over-deep/20` and `bg-under-deep/40`: `team/OwnershipCard`; the latter also `challenge/MovementPanel`.
  { fill: "over-deep", alpha: 0.2, side: "over" },
  { fill: "under-deep", alpha: 0.4, side: "under" },
] as const;

/** A highlight token (`rgb(r g b / a)`) as the color and alpha to composite. */
function parseTint(tokens: ThemeTokens, token: "highlight" | "highlight-soft"): { color: string; alpha: number } {
  const match = /^rgb\((\d+) (\d+) (\d+) \/ (\d*\.?\d+)\)$/.exec(tokens[token]);
  if (!match) throw new Error(`Expected ${token} as rgb(r g b / a), got "${tokens[token]}"`);
  const color = `#${match.slice(1, 4).map((byte) => Number(byte).toString(16).padStart(2, "0")).join("")}`;
  return { color, alpha: Number(match[4]) };
}

/** Every readability rule applied to the tokens, pair by pair. */
export function themeChecks(tokens: ThemeTokens, { distinct = true }: { distinct?: boolean } = {}): RuleCheck[] {
  const solid = (name: "ink-950" | "ink-900" | "ink-850" | "ink-800"): Surface => ({ name, color: tokens[name] });
  const solids = [solid("ink-950"), solid("ink-900"), solid("ink-850"), solid("ink-800")];
  const panels = solids.slice(0, 3);
  const layer = (label: string, top: string, alpha: number, below: Surface): Surface => ({
    name: `${label} over ${below.name}`,
    color: over(top, alpha, below.color),
  });
  const tint = (token: "highlight" | "highlight-soft", below: Surface): Surface => {
    const { color, alpha } = parseTint(tokens, token);
    return layer(token, color, alpha, below);
  };
  const surfaces = [
    ...solids,
    ...panels.map((below) => tint("highlight", below)),
    ...panels.map((below) => tint("highlight-soft", below)),
  ];

  const checks: RuleCheck[] = [];
  const check = (rule: RuleCheck["rule"], pair: string, value: number, min: number) => {
    checks.push({ rule, pair, value, min });
  };
  const checkOn = (rule: "text" | "shape", name: string, color: string, on: readonly Surface[]) => {
    const min = rule === "text" ? THEME.minText : THEME.minShape;
    for (const surface of on) check(rule, `${name} on ${surface.name}`, contrast(color, surface.color), min);
  };

  const texts = {
    "fog-50": tokens["fog-50"],
    "fog-300": tokens["fog-300"],
    "fog-400": tokens["fog-400"],
    accent: tokens.accent,
    link: tokens.link,
    over: FIXED_COLORS.over,
    under: FIXED_COLORS.under,
    positive: FIXED_COLORS.positive,
    negative: FIXED_COLORS.negative,
  };
  for (const [name, color] of Object.entries(texts)) checkOn("text", name, color, surfaces);

  checkOn("text", "accent", tokens.accent, [
    layer(`accent ${ACCENT_PILL_ALPHA * 100}%`, tokens.accent, ACCENT_PILL_ALPHA, solid("ink-850")),
    // The accent `ui/Badge` (`bg-highlight`) in a selected row: `overview/StandingsPanel`, `challenge/Leaderboard`.
    tint("highlight", tint("highlight", solid("ink-850"))),
    // The same badge in the viewer's row (`bg-highlight-soft`) of `nba/LeagueInterestCard`.
    tint("highlight", tint("highlight-soft", solid("ink-900"))),
  ]);

  for (const meaning of ["positive", "negative"] as const) {
    const color = FIXED_COLORS[meaning];
    const tints = MEANING_TINT_ALPHAS.flatMap((alpha) =>
      panels.map((below) => layer(`${meaning} ${alpha * 100}%`, color, alpha, below)),
    );
    checkOn("text", meaning, color, tints);
  }

  for (const { fill, alpha, side } of FRAMES) {
    const frame = [layer(`${fill} ${alpha * 100}%`, FIXED_COLORS[fill], alpha, solid("ink-850"))];
    for (const name of ["fog-50", "fog-300", "fog-400", "positive", "negative", side] as const) {
      checkOn("text", name, texts[name], frame);
    }
  }

  for (const fill of ["brand", "brand-strong"] as const) {
    check("button", `brand-ink on ${fill}`, contrast(tokens["brand-ink"], tokens[fill]), THEME.minText);
  }

  checkOn("shape", "accent", tokens.accent, surfaces);
  checkOn("shape", "progress", FIXED_COLORS.progress, surfaces);

  if (distinct) {
    for (const name of ["over", "under", "negative"] as const) {
      check("distinct", `accent vs ${name}`, okLabDistance(tokens.accent, FIXED_COLORS[name]), THEME.minDistance);
    }
  }
  return checks;
}

/** Every readability rule the tokens break, in a stable order; empty when the theme is usable. */
export function themeFailures(tokens: ThemeTokens, options?: { distinct?: boolean }): RuleFailure[] {
  return themeChecks(tokens, options)
    .filter(({ value, min }) => value < min)
    .map(({ rule, pair, value }) => ({ rule, pair, value }));
}

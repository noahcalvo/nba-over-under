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

interface Surface {
  name: string;
  color: string;
}

/** The translucent pill inside a panel that carries accent text. */
const ACCENT_PILL_ALPHA = 0.15;

/** A highlight token (`rgb(r g b / a)`) as the color and alpha to composite. */
function parseTint(tokens: ThemeTokens, token: "highlight" | "highlight-soft"): { color: string; alpha: number } {
  const match = /^rgb\((\d+) (\d+) (\d+) \/ (\d*\.?\d+)\)$/.exec(tokens[token]);
  if (!match) throw new Error(`Expected ${token} as rgb(r g b / a), got "${tokens[token]}"`);
  const color = `#${match.slice(1, 4).map((byte) => Number(byte).toString(16).padStart(2, "0")).join("")}`;
  return { color, alpha: Number(match[4]) };
}

/** Every readability rule the tokens break, in a stable order; empty when the theme is usable. */
export function themeFailures(tokens: ThemeTokens, { distinct = true }: { distinct?: boolean } = {}): RuleFailure[] {
  const solid = (name: "ink-950" | "ink-900" | "ink-850" | "ink-800"): Surface => ({ name, color: tokens[name] });
  const solids = [solid("ink-950"), solid("ink-900"), solid("ink-850"), solid("ink-800")];
  const tinted = (token: "highlight" | "highlight-soft"): Surface[] => {
    const { color, alpha } = parseTint(tokens, token);
    return solids.slice(0, 3).map((below) => ({ name: `${token} over ${below.name}`, color: over(color, alpha, below.color) }));
  };
  const highlighted = tinted("highlight");
  const textSurfaces = [...solids, ...highlighted, ...tinted("highlight-soft")];
  const shapeSurfaces = [...solids, highlighted[2]];

  const failures: RuleFailure[] = [];
  const check = (rule: RuleFailure["rule"], pair: string, value: number, min: number) => {
    if (value < min) failures.push({ rule, pair, value });
  };
  const checkOn = (rule: "text" | "shape", name: string, color: string, surfaces: readonly Surface[]) => {
    const min = rule === "text" ? THEME.minText : THEME.minShape;
    for (const surface of surfaces) check(rule, `${name} on ${surface.name}`, contrast(color, surface.color), min);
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
  for (const [name, color] of Object.entries(texts)) checkOn("text", name, color, textSurfaces);
  checkOn("text", "accent", tokens.accent, [
    { name: `accent ${ACCENT_PILL_ALPHA * 100}% over ink-850`, color: over(tokens.accent, ACCENT_PILL_ALPHA, tokens["ink-850"]) },
  ]);

  for (const fill of ["brand", "brand-strong"] as const) {
    check("button", `brand-ink on ${fill}`, contrast(tokens["brand-ink"], tokens[fill]), THEME.minText);
  }

  checkOn("shape", "accent", tokens.accent, shapeSurfaces);
  checkOn("shape", "progress", FIXED_COLORS.progress, shapeSurfaces);

  if (distinct) {
    for (const name of ["over", "under", "negative"] as const) {
      check("distinct", `accent vs ${name}`, okLabDistance(tokens.accent, FIXED_COLORS[name]), THEME.minDistance);
    }
  }
  return failures;
}

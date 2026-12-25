import { channels, mix } from "./color";
import type { TeamTheme, ThemeTokens } from "./types";

/** Colors with a meaning, and the chart color: the same in every theme. They mirror `src/app/globals.css`. */
export const FIXED_COLORS = {
  over: "#86f53c",
  under: "#9b6bff",
  positive: "#86f53c",
  negative: "#ff4d6d",
  progress: "#2f8fff",
  "over-deep": "#17320c",
  "under-deep": "#2b1a5c",
  "under-ink": "#e2d8ff",
} as const;

/**
 * The colors worked out from a theme's `base` and `tint`: `share` of the way from `from` to the tint, mixed in sRGB.
 * `themeTokens` (which the contrast tests read) and the generated stylesheet both come from here.
 */
export const MIXES = {
  "ink-900": { from: "base", share: 0.05 },
  "ink-850": { from: "base", share: 0.09 },
  "ink-800": { from: "base", share: 0.14 },
  "ink-700": { from: "base", share: 0.23 },
  // The outline of inputs, selects and secondary buttons: at least `THEME.minEdge` on a panel.
  "ink-600": { from: "base", share: 0.52 },
  "fog-50": { from: "#ffffff", share: 0.05 },
  "fog-300": { from: "#c8cfda", share: 0.12 },
  "fog-400": { from: "#a3adbd", share: 0.12 },
} as const;

/** Tokens that are another token; `ink-950` is the theme's `base` itself. */
export const ALIASES = { thumb: "ink-950", link: "accent" } as const;

/** An alpha tint of a color, as the highlight tokens are written. */
function tint(color: string, alpha: number): string {
  const [r, g, b] = channels(color);
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}

/** The default look as data, for putting it back inside a themed page. It mirrors `src/app/globals.css`. */
export const DEFAULT_TOKENS: ThemeTokens = {
  "ink-950": "#060d19",
  "ink-900": "#0a1424",
  "ink-850": "#0d1a2e",
  "ink-800": "#12223a",
  "ink-700": "#1b2d4a",
  "ink-600": "#2a3f62",
  "fog-50": "#f2f6fc",
  "fog-300": "#b4c2d8",
  "fog-400": "#8596b0",
  accent: "#86f53c",
  brand: "#86f53c",
  "brand-strong": "#a4ff5c",
  "brand-ink": "#0b1a05",
  thumb: "#f2f6fc",
  link: "#b39dff",
  highlight: tint("#86f53c", 0.1),
  "highlight-soft": tint("#86f53c", 0.05),
};

/** Every token of a theme; `exact` leaves the mixed ones unrounded, as a browser computes them. */
export function themeTokens(theme: TeamTheme, { exact = false }: { exact?: boolean } = {}): ThemeTokens {
  const mixed = Object.fromEntries(
    Object.entries(MIXES).map(([token, { from, share }]) => [
      token,
      mix(from === "base" ? theme.base : from, theme.tint, share, exact),
    ]),
  ) as Record<keyof typeof MIXES, string>;
  const set = {
    "ink-950": theme.base,
    ...mixed,
    accent: theme.accent,
    brand: theme.brand,
    "brand-strong": theme.brandStrong,
    "brand-ink": theme.brandInk,
    highlight: tint(theme.accent, theme.highlight),
    "highlight-soft": tint(theme.accent, theme.highlightSoft),
  };
  return { ...set, thumb: set[ALIASES.thumb], link: set[ALIASES.link] };
}

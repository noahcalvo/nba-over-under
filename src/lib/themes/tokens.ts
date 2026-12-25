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
} as const;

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

export function themeTokens(theme: TeamTheme): ThemeTokens {
  const ink = (share: number) => mix(theme.base, theme.tint, share);
  return {
    "ink-950": ink(0),
    "ink-900": ink(0.05),
    "ink-850": ink(0.09),
    "ink-800": ink(0.14),
    "ink-700": ink(0.23),
    "ink-600": ink(0.36),
    "fog-50": mix("#ffffff", theme.tint, 0.05),
    "fog-300": mix("#c8cfda", theme.tint, 0.12),
    "fog-400": mix("#a3adbd", theme.tint, 0.12),
    accent: theme.accent,
    brand: theme.brand,
    "brand-strong": theme.brandStrong,
    "brand-ink": theme.brandInk,
    thumb: ink(0),
    link: theme.accent,
    highlight: tint(theme.accent, theme.highlight),
    "highlight-soft": tint(theme.accent, theme.highlightSoft),
  };
}
